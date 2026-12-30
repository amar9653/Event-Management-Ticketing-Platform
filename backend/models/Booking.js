const mongoose = require("mongoose");
const crypto = require("crypto");

const bookingSchema = new mongoose.Schema(
    {
        bookingReference: {
            type: String,
            unique: true,
            default: () =>
                `BK-${crypto.randomBytes(6).toString("hex").toUpperCase()}`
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

        ticketType: {
            type: String,
            enum: ["General", "VIP", "Premium"],
            required: true
        },

        seats: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seat",
            required: true
        }],

        seatNumbers: [{
            type: String,
            required: true
        }],

        quantity: {
            type: Number,
            required: true,
            min: 1,
            max: 10
        },

        unitPrice: {
            type: Number,
            required: true,
            min: 0
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        bookingStatus: {
            type: String,
            enum: ["pending", "confirmed", "cancelled", "expired"],
            default: "pending",
            index: true
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded"],
            default: "pending",
            index: true
        },

        paymentMethod: {
            type: String,
            default: "razorpay"
        },

        razorpayOrderId: {
            type: String,
            default: null
        },

        razorpayPaymentId: {
            type: String,
            default: null
        },

        razorpaySignature: {
            type: String,
            default: null,
            select: false
        },

        lockedUntil: {
            type: Date,
            default: null,
            index: true
        }
    },
    {
        timestamps: true
    }
);

bookingSchema.index({ attendee: 1, createdAt: -1 });
bookingSchema.index({ event: 1, bookingStatus: 1 });

module.exports = mongoose.model("Booking", bookingSchema);