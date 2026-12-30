const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema(
    {
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true,
            index: true
        },

        ticketType: {
            type: String,
            enum: ["General", "VIP", "Premium"],
            default: "General",
            index: true
        },

        seatNumber: {
            type: String,
            required: true,
            trim: true
        },

        seatStatus: {
            type: String,
            enum: ["available", "locked", "booked"],
            default: "available",
            index: true
        },

        lockedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            default: null
        },

        lockedUntil: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Same event and ticket category cannot have duplicate seat numbers.
seatSchema.index(
    { event: 1, ticketType: 1, seatNumber: 1 },
    { unique: true }
);

module.exports = mongoose.model("Seat", seatSchema);