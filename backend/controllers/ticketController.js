
const mongoose = require("mongoose");
const Ticket = require("../models/Ticket");
const PDFDocument = require("pdfkit");
const Booking = require("../models/Booking");

// GET ALL TICKETS OF LOGGED-IN ATTENDEE
const getMyTickets = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can view tickets"
            });
        }

        const tickets = await Ticket.find({
            attendee: req.user.id
        })
            .populate("event", "title name date city venue")
            .populate("booking", "bookingReference bookingStatus paymentStatus totalAmount")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets
        });

    } catch (error) {
        console.error("Get My Tickets Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch tickets"
        });
    }
};


// GET SINGLE TICKET DETAILS
const getTicketById = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can view ticket details"
            });
        }

        const { ticketId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(ticketId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID"
            });
        }

        const ticket = await Ticket.findOne({
            _id: ticketId,
            attendee: req.user.id
        })
            .populate("event")
            .populate("booking", "bookingReference bookingStatus paymentStatus totalAmount")
            .populate("seat", "seatNumber ticketType");

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        return res.status(200).json({
            success: true,
            ticket
        });

    } catch (error) {
        console.error("Get Ticket Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch ticket details"
        });
    }
};


// DOWNLOAD PDF TICKET
const downloadTicketPDF = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can download tickets"
            });
        }

        const { ticketId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(ticketId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID"
            });
        }

        const ticket = await Ticket.findOne({
            _id: ticketId,
            attendee: req.user.id
        })
            .populate("event")
            .populate("booking", "bookingReference bookingStatus paymentStatus totalAmount");

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        if (
            ticket.ticketStatus !== "valid" ||
            !ticket.booking ||
            ticket.booking.bookingStatus !== "confirmed" ||
            ticket.booking.paymentStatus !== "paid"
        ) {
            return res.status(400).json({
                success: false,
                message: "Only valid, paid and confirmed tickets can be downloaded"
            });
        }

        const event = ticket.event || {};

        const doc = new PDFDocument({
            size: "A4",
            margin: 50
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${ticket.ticketNumber}.pdf"`
        );

        doc.pipe(res);

        doc.fontSize(22)
            .text("EVENT TICKET", { align: "center" });

        doc.moveDown();

        doc.fontSize(12)
            .text(`Ticket Number: ${ticket.ticketNumber}`)
            .text(`Booking Reference: ${ticket.booking.bookingReference}`)
            .text(`Event: ${event.title || event.name || "Event"}`)
            .text(`Date: ${event.date ? new Date(event.date).toLocaleString("en-IN") : "Not available"}`)
            .text(`Venue: ${event.venue || "Not available"}`)
            .text(`City: ${event.city || "Not available"}`)
            .text(`Ticket Type: ${ticket.ticketType}`)
            .text(`Seat Number: ${ticket.seatNumber}`)
            .text(`Amount Paid: INR ${ticket.booking.totalAmount}`)
            .text(`Ticket Status: ${ticket.ticketStatus.toUpperCase()}`);

        if (
            ticket.qrCode &&
            ticket.qrCode.startsWith("data:image/png;base64,")
        ) {
            const qrBuffer = Buffer.from(
                ticket.qrCode.split(",")[1],
                "base64"
            );

            doc.moveDown(2);
            doc.text("Scan QR Code at Entry", { align: "center" });

            doc.image(qrBuffer, 220, doc.y + 15, {
                fit: [150, 150],
                align: "center"
            });
        }

        doc.end();

    } catch (error) {
        console.error("Download Ticket PDF Error:", error);

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Unable to generate PDF ticket"
            });
        }

        res.destroy(error);
    }
};


// VALIDATE TICKET
const validateTicket = async (req, res) => {
    try {
        if (!["organizer", "admin"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only organizers and admins can validate tickets"
            });
        }

        const { ticketNumber } = req.params;

        const ticket = await Ticket.findOne({ ticketNumber })
            .populate("event")
            .populate("booking", "bookingReference bookingStatus paymentStatus")
            .populate("attendee", "name email");

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Invalid ticket. Ticket not found."
            });
        }

        if (!ticket.event) {
            return res.status(404).json({
                success: false,
                message: "Ticket event not found"
            });
        }

        // Verify organizer owns the event
        if (
            req.user.role === "organizer" &&
            ticket.event.organizer.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to validate tickets for this event"
            });
        }

        if (
            !ticket.booking ||
            ticket.booking.bookingStatus !== "confirmed" ||
            ticket.booking.paymentStatus !== "paid"
        ) {
            return res.status(400).json({
                success: false,
                message: "Ticket booking or payment is not confirmed"
            });
        }

        if (ticket.ticketStatus !== "valid") {
            return res.status(400).json({
                success: false,
                message: ticket.ticketStatus === "used"
                    ? "Ticket has already been used"
                    : "Ticket has been cancelled or is invalid"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Ticket is valid",
            ticket
        });

    } catch (error) {
        console.error("Validate Ticket Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to validate ticket"
        });
    }
};


// CHECK-IN ATTENDEE
const checkInTicket = async (req, res) => {
    try {
        if (!["organizer", "admin"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Only organizers and admins can check in attendees"
            });
        }

        const { ticketNumber } = req.params;

        const existingTicket = await Ticket.findOne({ ticketNumber })
            .populate("event");

        if (!existingTicket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        if (!existingTicket.event) {
            return res.status(404).json({
                success: false,
                message: "Ticket event not found"
            });
        }

        // Verify organizer owns the event
        if (
            req.user.role === "organizer" &&
            existingTicket.event.organizer.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to check in attendees for this event"
            });
        }

        if (existingTicket.ticketStatus !== "valid") {
            return res.status(400).json({
                success: false,
                message: existingTicket.ticketStatus === "used"
                    ? "Attendee has already checked in"
                    : "Ticket is cancelled or invalid"
            });
        }

        // Verify booking before marking ticket as used
        const booking = await Booking.findById(existingTicket.booking);

        if (
            !booking ||
            booking.bookingStatus !== "confirmed" ||
            booking.paymentStatus !== "paid"
        ) {
            return res.status(400).json({
                success: false,
                message: "Booking or payment is not confirmed"
            });
        }

        // Atomic update prevents duplicate check-in
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: existingTicket._id,
                ticketStatus: "valid"
            },
            {
                $set: {
                    ticketStatus: "used",
                    checkedInAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!ticket) {
            return res.status(400).json({
                success: false,
                message: "Ticket has already been used or is no longer valid"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Attendee checked in successfully",
            ticket
        });

    } catch (error) {
        console.error("Check-In Ticket Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to check in attendee"
        });
    }
};


module.exports = {
    getMyTickets,
    getTicketById,
    downloadTicketPDF,
    validateTicket,
    checkInTicket
};
