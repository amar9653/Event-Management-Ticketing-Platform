
const express = require("express");
const router = express.Router();

const {
    createBooking,
    getMyBookings
} = require("../controllers/bookingController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all bookings of logged-in attendee
router.get("/my-bookings", authMiddleware, getMyBookings);

// Create booking and reserve tickets
router.post("/", authMiddleware, createBooking);

module.exports = router;
