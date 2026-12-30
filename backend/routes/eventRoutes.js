const express = require("express");
const router = express.Router();

const {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
    searchEvents,
    getPendingEvents,
    updateEventStatus,
    getMyEvents,
    getAdminEvents
} = require("../controllers/eventController");

const authMiddleware = require("../middleware/authMiddleware");

// Create Event
router.post("/", authMiddleware, createEvent);

// Search Events
router.get("/search", searchEvents);

// Organizer: Get My Events
router.get("/my-events", authMiddleware, getMyEvents);

// Admin: Get Pending Events
router.get("/pending", authMiddleware, getPendingEvents);

// Admin: Approve or Reject Event
router.patch("/:id/status", authMiddleware, updateEventStatus);

// Admin: Get All Events with Status Filter
router.get("/admin/all", authMiddleware, getAdminEvents);

// Get All Approved Events
router.get("/", getAllEvents);

// Get Single Event
router.get("/:id", getSingleEvent);

// Update Event
router.put("/:id", authMiddleware, updateEvent);

// Delete Event
router.delete("/:id", authMiddleware, deleteEvent);

module.exports = router;