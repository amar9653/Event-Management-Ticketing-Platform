const express = require("express");
const router = express.Router();

const {
    generateSeats,
    getEventSeats,
    lockSeats,
    unlockSeats
} = require("../controllers/seatController");

const authMiddleware = require("../middleware/authMiddleware");

// Generate seats for an event
router.post("/:eventId/generate", authMiddleware, generateSeats);

// Get all seats for an event
router.get("/:eventId", getEventSeats);

// Temporarily lock selected seats
router.post("/:eventId/lock", authMiddleware, lockSeats);

// Release locked seats
router.post("/:eventId/unlock", authMiddleware, unlockSeats);

module.exports = router;