
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const Seat = require("../models/Seat");

// Release expired pending bookings and their linked seats.
const expirePendingBookings = async (eventId = null) => {
    const now = new Date();

    const filter = {
        bookingStatus: "pending",
        paymentStatus: "pending",
        lockedUntil: { $lte: now }
    };

    if (eventId) {
        filter.event = eventId;
    }

    const expiredBookings = await Booking.find(filter)
        .select("_id event quantity seats");

    let releasedCount = 0;

    for (const booking of expiredBookings) {
        // Claim the booking only once.
        const claimedBooking = await Booking.findOneAndUpdate(
            {
                _id: booking._id,
                bookingStatus: "pending",
                paymentStatus: "pending",
                lockedUntil: { $lte: now }
            },
            {
                $set: {
                    bookingStatus: "expired"
                }
            },
            { new: true }
        );

        if (!claimedBooking) {
            continue;
        }

        if (claimedBooking.seats && claimedBooking.seats.length > 0) {
            // Release only seats belonging to this expired booking.
            await Seat.updateMany(
                {
                    _id: { $in: claimedBooking.seats },
                    booking: claimedBooking._id,
                    seatStatus: "locked"
                },
                {
                    $set: {
                        seatStatus: "available",
                        lockedBy: null,
                        lockedUntil: null,
                        booking: null
                    }
                }
            );
        } else {
            // Compatibility for old quantity-based bookings.
            await Event.updateOne(
                { _id: claimedBooking.event },
                {
                    $inc: {
                        availableSeats: claimedBooking.quantity
                    }
                }
            );
        }

        releasedCount++;
    }

    return releasedCount;
};

// CREATE BOOKING USING PREVIOUSLY LOCKED SEATS
const createBooking = async (req, res) => {
    let createdBooking = null;

    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can book tickets"
            });
        }

        const { eventId, ticketType, seatIds } = req.body;

        // Validate event ID.
        if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid event ID"
            });
        }

        // Validate ticket category.
        if (!["General", "VIP", "Premium"].includes(ticketType)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid ticket category"
            });
        }

        // Validate selected seats.
        if (
            !Array.isArray(seatIds) ||
            seatIds.length < 1 ||
            seatIds.length > 10 ||
            seatIds.some(id => !mongoose.Types.ObjectId.isValid(id)) ||
            new Set(seatIds.map(id => id.toString())).size !== seatIds.length
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide 1 to 10 unique valid seat IDs"
            });
        }

        const ticketQuantity = seatIds.length;

        // Release expired bookings for this event.
        await expirePendingBookings(eventId);

        // Find an approved event.
        const event = await Event.findOne({
            _id: eventId,
            status: "approved"
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Approved event not found"
            });
        }

        // Get the price from the database, not the frontend.
        const selectedTicket = event.ticketTypes.find(
            ticket => ticket.name === ticketType
        );

        if (!selectedTicket) {
            return res.status(400).json({
                success: false,
                message: "Selected ticket category does not exist"
            });
        }

        const now = new Date();

        // Verify that every selected seat is locked by this attendee.
        const lockedSeats = await Seat.find({
            _id: { $in: seatIds },
            event: eventId,
            ticketType,
            seatStatus: "locked",
            lockedBy: req.user.id,
            lockedUntil: { $gt: now },
            booking: null
        });

        if (lockedSeats.length !== ticketQuantity) {
            return res.status(409).json({
                success: false,
                message: "Some selected seats are no longer locked by you. Please select seats again."
            });
        }

        // Calculate the earliest lock expiry.
        const lockedUntil = new Date(
            Math.min(
                ...lockedSeats.map(seat => seat.lockedUntil.getTime())
            )
        );

        const unitPrice = selectedTicket.price;
        const totalAmount = unitPrice * ticketQuantity;

        // Create the pending booking.
        createdBooking = await Booking.create({
            attendee: req.user.id,
            event: event._id,
            ticketType,
            seats: lockedSeats.map(seat => seat._id),
            seatNumbers: lockedSeats.map(seat => seat.seatNumber),
            quantity: ticketQuantity,
            unitPrice,
            totalAmount,
            bookingStatus: "pending",
            paymentStatus: "pending",
            lockedUntil
        });

        // Link the locked seats to this booking.
        const linkedSeats = await Seat.updateMany(
            {
                _id: { $in: seatIds },
                event: eventId,
                ticketType,
                seatStatus: "locked",
                lockedBy: req.user.id,
                lockedUntil: { $gt: now },
                booking: null
            },
            {
                $set: {
                    booking: createdBooking._id
                }
            }
        );

        // If any seat could not be linked, roll back the booking.
        if (linkedSeats.modifiedCount !== ticketQuantity) {
            await Seat.updateMany(
                {
                    _id: { $in: seatIds },
                    booking: createdBooking._id
                },
                {
                    $set: {
                        booking: null
                    }
                }
            );

            await Booking.deleteOne({
                _id: createdBooking._id
            });

            createdBooking = null;

            return res.status(409).json({
                success: false,
                message: "Unable to reserve all selected seats. Please try again."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Booking created successfully. Complete payment before your seat lock expires.",
            booking: {
                id: createdBooking._id,
                bookingReference: createdBooking.bookingReference,
                event: event._id,
                ticketType: createdBooking.ticketType,
                seats: createdBooking.seats,
                seatNumbers: createdBooking.seatNumbers,
                quantity: createdBooking.quantity,
                unitPrice: createdBooking.unitPrice,
                totalAmount: createdBooking.totalAmount,
                bookingStatus: createdBooking.bookingStatus,
                paymentStatus: createdBooking.paymentStatus,
                lockedUntil: createdBooking.lockedUntil
            }
        });

    } catch (error) {
        console.error("Create Booking Error:", error);

        // Roll back if booking was created but a later operation failed.
        if (createdBooking) {
            try {
                await Seat.updateMany(
                    {
                        booking: createdBooking._id,
                        seatStatus: "locked"
                    },
                    {
                        $set: {
                            booking: null
                        }
                    }
                );

                await Booking.deleteOne({
                    _id: createdBooking._id
                });
            } catch (rollbackError) {
                console.error(
                    "Booking rollback failed:",
                    rollbackError.message
                );
            }
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create booking"
        });
    }
};

// GET ALL BOOKINGS OF LOGGED-IN ATTENDEE
const getMyBookings = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can view their bookings"
            });
        }

        const bookings = await Booking.find({
            attendee: req.user.id
        })
            .populate("event", "title name date location venue")
            .populate("seats", "seatNumber ticketType seatStatus")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your bookings"
        });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    expirePendingBookings
};
