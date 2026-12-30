
const mongoose = require("mongoose");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const QRCode = require("qrcode");

const Booking = require("../models/Booking");
const Seat = require("../models/Seat");
const Ticket = require("../models/Ticket");

// GENERATE TICKETS AND QR CODES
const generateTicketsForBooking = async (booking) => {
    const seats = await Seat.find({
        _id: { $in: booking.seats },
        event: booking.event,
        booking: booking._id,
        seatStatus: "booked"
    });

    if (seats.length !== booking.quantity) {
        throw new Error("Unable to find all booked seats for ticket generation");
    }

    const tickets = await Promise.all(
        seats.map(async (seat) => {
            let ticket = await Ticket.findOne({
                booking: booking._id,
                seat: seat._id
            });

            if (ticket) {
                return ticket;
            }

            ticket = new Ticket({
                booking: booking._id,
                attendee: booking.attendee,
                event: booking.event,
                seat: seat._id,
                seatNumber: seat.seatNumber,
                ticketType: booking.ticketType
            });

            const qrPayload = JSON.stringify({
                ticketNumber: ticket.ticketNumber,
                bookingReference: booking.bookingReference
            });

            ticket.qrCode = await QRCode.toDataURL(qrPayload);

            try {
                return await ticket.save();
            } catch (error) {
                // Handle duplicate ticket creation safely.
                if (error.code === 11000) {
                    const existingTicket = await Ticket.findOne({
                        booking: booking._id,
                        seat: seat._id
                    });

                    if (existingTicket) {
                        return existingTicket;
                    }
                }

                throw error;
            }
        })
    );

    return tickets;
};

// CREATE RAZORPAY PAYMENT ORDER
const createPaymentOrder = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can make payments"
            });
        }

        const { bookingId } = req.body;

        if (!bookingId || !mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid booking ID"
            });
        }

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Payment gateway is not configured"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            attendee: req.user.id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (
            booking.bookingStatus !== "pending" ||
            booking.paymentStatus !== "pending"
        ) {
            return res.status(400).json({
                success: false,
                message: "This booking is not eligible for payment"
            });
        }

        if (!booking.lockedUntil || booking.lockedUntil <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Seat lock has expired. Please create a new booking."
            });
        }

        const lockedSeatCount = await Seat.countDocuments({
            _id: { $in: booking.seats },
            event: booking.event,
            seatStatus: "locked",
            lockedBy: req.user.id,
            booking: booking._id,
            lockedUntil: { $gt: new Date() }
        });

        if (lockedSeatCount !== booking.quantity) {
            return res.status(409).json({
                success: false,
                message: "Some seats are no longer reserved. Please create a new booking."
            });
        }

        if (booking.razorpayOrderId) {
            return res.status(200).json({
                success: true,
                message: "Existing payment order retrieved",
                order: {
                    id: booking.razorpayOrderId,
                    amount: Math.round(booking.totalAmount * 100),
                    currency: "INR"
                },
                keyId: process.env.RAZORPAY_KEY_ID
            });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });

        const amountInPaise = Math.round(booking.totalAmount * 100);

        if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking amount"
            });
        }

        const order = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: booking.bookingReference,
            notes: {
                bookingId: booking._id.toString(),
                bookingReference: booking.bookingReference,
                attendeeId: req.user.id.toString()
            }
        });

        booking.razorpayOrderId = order.id;
        await booking.save();

        return res.status(201).json({
            success: true,
            message: "Payment order created successfully",
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency
            },
            keyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error("Create Payment Order Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create payment order"
        });
    }
};

// VERIFY RAZORPAY PAYMENT
const verifyPayment = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can verify payments"
            });
        }

        const {
            bookingId,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !bookingId ||
            !mongoose.Types.ObjectId.isValid(bookingId) ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Required payment verification details are missing"
            });
        }

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Payment gateway is not configured"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            attendee: req.user.id
        }).select("+razorpaySignature");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Idempotency: retry ticket generation for an already paid booking.
        if (
            booking.bookingStatus === "confirmed" &&
            booking.paymentStatus === "paid" &&
            booking.razorpayPaymentId === razorpay_payment_id
        ) {
            const tickets = await generateTicketsForBooking(booking);

            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                booking,
                tickets,
                ticketsGenerated: true
            });
        }

        if (
            booking.bookingStatus !== "pending" ||
            booking.paymentStatus !== "pending"
        ) {
            return res.status(400).json({
                success: false,
                message: "This booking is not eligible for verification"
            });
        }

        if (booking.razorpayOrderId !== razorpay_order_id) {
            return res.status(400).json({
                success: false,
                message: "Payment order does not match this booking"
            });
        }

        // Verify Razorpay signature.
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const expectedBuffer = Buffer.from(expectedSignature, "hex");
        const receivedBuffer = Buffer.from(razorpay_signature, "hex");

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        // Verify payment directly with Razorpay.
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });

        const payment = await razorpay.payments.fetch(razorpay_payment_id);

        if (
            payment.order_id !== razorpay_order_id ||
            payment.status !== "captured" ||
            payment.amount !== Math.round(booking.totalAmount * 100) ||
            payment.currency !== "INR"
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment details could not be verified"
            });
        }

        const reservedSeatCount = await Seat.countDocuments({
            _id: { $in: booking.seats },
            event: booking.event,
            booking: booking._id,
            $or: [
                {
                    seatStatus: "locked",
                    lockedBy: req.user.id
                },
                {
                    seatStatus: "booked"
                }
            ]
        });

        if (reservedSeatCount !== booking.quantity) {
            return res.status(409).json({
                success: false,
                message: "Seat reservation is no longer valid. Please contact support with your payment ID.",
                paymentId: razorpay_payment_id
            });
        }

        // Confirm payment.
        booking.paymentStatus = "paid";
        booking.bookingStatus = "confirmed";
        booking.razorpayPaymentId = razorpay_payment_id;
        booking.razorpaySignature = razorpay_signature;
        booking.lockedUntil = null;

        await booking.save();

        // Convert locked seats into booked seats.
        await Seat.updateMany(
            {
                _id: { $in: booking.seats },
                event: booking.event,
                booking: booking._id,
                seatStatus: "locked",
                lockedBy: req.user.id
            },
            {
                $set: {
                    seatStatus: "booked",
                    lockedBy: null,
                    lockedUntil: null
                }
            }
        );

        const bookedSeatCount = await Seat.countDocuments({
            _id: { $in: booking.seats },
            event: booking.event,
            booking: booking._id,
            seatStatus: "booked"
        });

        if (bookedSeatCount !== booking.quantity) {
            return res.status(409).json({
                success: false,
                message: "Payment is confirmed, but some seats could not be finalized. Please contact support with your payment ID.",
                paymentId: razorpay_payment_id,
                bookingConfirmed: true,
                ticketsGenerated: false
            });
        }

        // Generate tickets and QR codes.
        let tickets;

        try {
            tickets = await generateTicketsForBooking(booking);
        } catch (ticketError) {
            console.error("Ticket Generation Error:", ticketError);

            return res.status(200).json({
                success: true,
                message: "Payment confirmed. Ticket generation is pending; retry verification to generate tickets.",
                booking,
                ticketsGenerated: false
            });
        }

        return res.status(200).json({
            success: true,
            message: "Payment verified, booking confirmed and tickets generated successfully",
            booking,
            tickets,
            ticketsGenerated: true
        });

    } catch (error) {
        console.error("Verify Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify payment. Please contact support if money was deducted."
        });
    }
};
module.exports = {
    createPaymentOrder,
    verifyPayment
};