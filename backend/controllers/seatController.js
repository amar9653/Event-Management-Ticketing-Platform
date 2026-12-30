
const mongoose = require("mongoose");
const Seat = require("../models/Seat");
const Event = require("../models/Event");

const LOCK_DURATION_MINUTES = 10;

// Release expired seat locks
const releaseExpiredLocks = async (eventId) => {
    const now = new Date();

    const result = await Seat.updateMany(
        {
            event: eventId,
            seatStatus: "locked",
            lockedUntil: { $lte: now }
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

    return result.modifiedCount;
};

// GENERATE CATEGORY-WISE SEATS
const generateSeats = async (req, res) => {
    try {
        const { eventId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = event.organizer.toString() === req.user.id;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to generate seats"
            });
        }

        const existingSeats = await Seat.countDocuments({
            event: eventId
        });

        if (existingSeats > 0) {
            return res.status(409).json({
                success: false,
                message: "Seats have already been generated",
                totalSeats: existingSeats
            });
        }

        const ticketTypes = event.ticketTypes?.length
            ? event.ticketTypes
            : [{
                name: "General",
                totalSeats: event.totalSeats
            }];

        const prefixes = {
            General: "GEN",
            VIP: "VIP",
            Premium: "PRE"
        };

        const seats = [];

        for (const ticket of ticketTypes) {
            const prefix = prefixes[ticket.name];

            if (
                !prefix ||
                !Number.isInteger(ticket.totalSeats) ||
                ticket.totalSeats < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket category or seat quantity"
                });
            }

            for (let i = 1; i <= ticket.totalSeats; i++) {
                seats.push({
                    event: eventId,
                    ticketType: ticket.name,
                    seatNumber: `${prefix}-${String(i).padStart(3, "0")}`,
                    seatStatus: "available"
                });
            }
        }

        await Seat.insertMany(seats);

        return res.status(201).json({
            success: true,
            message: "Category-wise seats generated successfully",
            totalSeats: seats.length,
            categories: ticketTypes.map(ticket => ({
                name: ticket.name,
                totalSeats: ticket.totalSeats
            }))
        });

    } catch (error) {
        console.error("Generate Seats Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate seats"
        });
    }
};

// GET ALL SEATS FOR AN EVENT
const getEventSeats = async (req, res) => {
    try {
        const { eventId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        const event = await Event.findOne({
            _id: eventId,
            status: "approved"
        }).select("title totalSeats availableSeats ticketPrice ticketTypes");

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Approved event not found"
            });
        }

        await releaseExpiredLocks(eventId);

        const seats = await Seat.find({
            event: eventId
        })
            .select("ticketType seatNumber seatStatus lockedUntil")
            .sort({ ticketType: 1, seatNumber: 1 });

        return res.status(200).json({
            success: true,
            event,
            totalSeats: seats.length,
            seats
        });

    } catch (error) {
        console.error("Get Event Seats Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch event seats"
        });
    }
};

// LOCK SELECTED SEATS FOR 10 MINUTES
const lockSeats = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can lock seats"
            });
        }

        const { eventId } = req.params;
        const { seatIds } = req.body;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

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

        await releaseExpiredLocks(eventId);

        const now = new Date();
        const lockedUntil = new Date(
            now.getTime() + LOCK_DURATION_MINUTES * 60 * 1000
        );

        // Atomically lock only available seats.
        const result = await Seat.updateMany(
            {
                _id: { $in: seatIds },
                event: eventId,
                seatStatus: "available"
            },
            {
                $set: {
                    seatStatus: "locked",
                    lockedBy: req.user.id,
                    lockedUntil
                }
            }
        );

        // If even one requested seat was unavailable,
        // release the seats acquired by this request.
        if (result.modifiedCount !== seatIds.length) {
            await Seat.updateMany(
                {
                    _id: { $in: seatIds },
                    event: eventId,
                    seatStatus: "locked",
                    lockedBy: req.user.id,
                    lockedUntil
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

            return res.status(409).json({
                success: false,
                message: "One or more selected seats are unavailable. Please select again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Seats locked successfully for 10 minutes",
            seatIds,
            lockedUntil
        });

    } catch (error) {
        console.error("Lock Seats Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to lock selected seats"
        });
    }
};

// UNLOCK SELECTED SEATS
const unlockSeats = async (req, res) => {
    try {
        if (req.user.role !== "attendee") {
            return res.status(403).json({
                success: false,
                message: "Only attendees can unlock seats"
            });
        }

        const { eventId } = req.params;
        const { seatIds } = req.body;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        if (
            !Array.isArray(seatIds) ||
            seatIds.length < 1 ||
            seatIds.some(id => !mongoose.Types.ObjectId.isValid(id))
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid seat IDs"
            });
        }

        const result = await Seat.updateMany(
    {
        _id: { $in: seatIds },
        event: eventId,
        seatStatus: "locked",
        lockedBy: req.user.id,
        lockedUntil: { $gt: new Date() },
        booking: null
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

        return res.status(200).json({
            success: true,
            message: "Your selected seats have been released",
            releasedSeats: result.modifiedCount
        });

    } catch (error) {
        console.error("Unlock Seats Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to unlock seats"
        });
    }
};

module.exports = {
    generateSeats,
    getEventSeats,
    lockSeats,
    unlockSeats,
    releaseExpiredLocks
};
