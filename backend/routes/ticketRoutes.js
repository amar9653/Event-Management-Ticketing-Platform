
const express = require("express");
const router = express.Router();

const {
    getMyTickets,
    getTicketById,
    downloadTicketPDF,
    validateTicket,
    checkInTicket
} = require("../controllers/ticketController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all tickets of logged-in attendee
router.get("/my-tickets", authMiddleware, getMyTickets);

// Validate ticket
router.get("/validate/:ticketNumber", authMiddleware, validateTicket);

// Check-in attendee
router.post("/check-in/:ticketNumber", authMiddleware, checkInTicket);

// Download ticket as PDF
router.get("/:ticketId/download", authMiddleware, downloadTicketPDF);

// Get single ticket details
router.get("/:ticketId", authMiddleware, getTicketById);

module.exports = router;
