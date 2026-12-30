
const mongoose = require("mongoose");
const crypto = require("crypto");

const ticketSchema = new mongoose.Schema(
    {
        ticketNumber: {
            type: String,
            unique: true,
            required: true,
            default: () => `TKT-${crypto.randomBytes(6).toString("hex").toUpperCase()}`
        },

        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
            index: true
        },

        attendee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Event",
            required: true,
            index: true
        },

        seat: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seat",
            required: true
        },

        seatNumber: {
            type: String,
            required: true
        },

        ticketType: {
            type: String,
            enum: ["General", "VIP", "Premium"],
            required: true
        },

        qrCode: {
            type: String,
            default: null
        },

        ticketStatus: {
            type: String,
            enum: ["valid", "used", "cancelled"],
            default: "valid",
            index: true
        },

        checkedInAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

ticketSchema.index({ booking: 1, seat: 1 }, { unique: true });

module.exports = mongoose.model("Ticket", ticketSchema);
