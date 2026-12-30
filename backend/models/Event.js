
const mongoose = require("mongoose");

const ticketTypeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            enum: ["General", "VIP", "Premium"],
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        totalSeats: {
            type: Number,
            required: true,
            min: 1
        },

        availableSeats: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { _id: false }
);

const eventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        time: {
            type: String,
            required: true
        },

        venue: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        ticketPrice: {
            type: Number,
            required: true,
            min: 0
        },

        totalSeats: {
            type: Number,
            required: true,
            min: 1
        },

        availableSeats: {
            type: Number,
            required: true,
            min: 0
        },

        ticketTypes: {
            type: [ticketTypeSchema],
            default: []
        },

        image: {
            type: String,
            default: ""
        },

        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Event", eventSchema);
