const Event = require("../models/Event");

// CREATE EVENT
const createEvent = async (req, res) => {
    try {
        const {
            title, description, category, date, time,
            venue, city, ticketPrice, totalSeats, image
        } = req.body;

        if (req.user.role !== "organizer") {
            return res.status(403).json({
                success: false,
                message: "Only organizers can create events"
            });
        }

        if (
            !title || !description || !category ||
            !date || !time || !venue || !city ||
            ticketPrice === undefined || totalSeats === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (
            !Number.isFinite(Number(ticketPrice)) ||
            Number(ticketPrice) < 0 ||
            !Number.isInteger(Number(totalSeats)) ||
            Number(totalSeats) < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket price or total seats"
            });
        }

        const eventDate = new Date(date);

        if (Number.isNaN(eventDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid event date"
            });
        }

        const event = await Event.create({
            title,
            description,
            category,
            date: eventDate,
            time,
            venue,
            city,
            ticketPrice: Number(ticketPrice),
            totalSeats: Number(totalSeats),
            availableSeats: Number(totalSeats),
            image: image || "",
            organizer: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Event created successfully. Waiting for admin approval.",
            event
        });

    } catch (error) {
        console.error("Create Event Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to create event"
        });
    }
};


// GET ALL APPROVED EVENTS
const getAllEvents = async (req, res) => {
    try {
        const events = await Event.find({ status: "approved" })
            .populate("organizer", "name email")
            .sort({ date: 1 });

        return res.status(200).json({
            success: true,
            totalEvents: events.length,
            events
        });

    } catch (error) {
        console.error("Get Events Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch events"
        });
    }
};
// SEARCH AND FILTER EVENTS
const searchEvents = async (req, res) => {
    try {
        const { keyword, category, city, date } = req.query;

        const filter = { status: "approved" };

        if (keyword) {
            filter.title = {
                $regex: keyword,
                $options: "i"
            };
        }

        if (category) {
            filter.category = {
                $regex: `^${category}$`,
                $options: "i"
            };
        }

        if (city) {
            filter.city = {
                $regex: city,
                $options: "i"
            };
        }

        if (date) {
            const startDate = new Date(date);

            if (Number.isNaN(startDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date"
                });
            }

            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 1);

            filter.date = {
                $gte: startDate,
                $lt: endDate
            };
        }

        const events = await Event.find(filter)
            .populate("organizer", "name email")
            .sort({ date: 1 });

        return res.status(200).json({
            success: true,
            totalEvents: events.length,
            events
        });

    } catch (error) {
        console.error("Search Events Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to search events"
        });
    }
};


// GET SINGLE EVENT
const getSingleEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id)
            .populate("organizer", "name email");

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // Only approved events are visible
        if (event.status !== "approved") {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            event
        });

    } catch (error) {
        console.error("Get Single Event Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch event"
        });
    }
};


// UPDATE EVENT
const updateEvent = async (req, res) => {
    try {
        if (req.user.role !== "organizer") {
            return res.status(403).json({
                success: false,
                message: "Only organizers can update events"
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        if (event.organizer.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own events"
            });
        }

        const allowedFields = [
            "title", "description", "category", "date",
            "time", "venue", "city", "ticketPrice",
            "totalSeats", "image"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                event[field] = req.body[field];
            }
        });

        if (req.body.date !== undefined) {
            const eventDate = new Date(req.body.date);

            if (Number.isNaN(eventDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event date"
                });
            }

            event.date = eventDate;
        }

        if (req.body.ticketPrice !== undefined) {
            const price = Number(req.body.ticketPrice);

            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket price"
                });
            }

            event.ticketPrice = price;
        }

        if (req.body.totalSeats !== undefined) {
            const newTotalSeats = Number(req.body.totalSeats);
            const bookedSeats = event.totalSeats - event.availableSeats;

            if (
                !Number.isInteger(newTotalSeats) ||
                newTotalSeats < 1 ||
                newTotalSeats < bookedSeats
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Total seats cannot be less than already booked seats"
                });
            }

            event.totalSeats = newTotalSeats;
            event.availableSeats = newTotalSeats - bookedSeats;
        }

        await event.save();

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event
        });

    } catch (error) {
        console.error("Update Event Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to update event"
        });
    }
};


// DELETE EVENT
const deleteEvent = async (req, res) => {
    try {
        if (req.user.role !== "organizer") {
            return res.status(403).json({
                success: false,
                message: "Only organizers can delete events"
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        if (event.organizer.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own events"
            });
        }

        await Event.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        });

    } catch (error) {
        console.error("Delete Event Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to delete event"
        });
    }
};
// GET ORGANIZER'S OWN EVENTS
const getMyEvents = async (req, res) => {
    try {
        if (req.user.role !== "organizer") {
            return res.status(403).json({
                success: false,
                message: "Only organizers can view their events"
            });
        }

        const events = await Event.find({
            organizer: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEvents: events.length,
            events
        });

    } catch (error) {
        console.error("Get My Events Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your events"
        });
    }
};
// GET PENDING EVENTS (ADMIN)
const getPendingEvents = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can view pending events"
            });
        }

        const events = await Event.find({ status: "pending" })
            .populate("organizer", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEvents: events.length,
            events
        });

    } catch (error) {
        console.error("Pending Events Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch pending events"
        });
    }
};


// APPROVE OR REJECT EVENT (ADMIN)
const updateEventStatus = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Only admin can approve or reject events"
            });
        }

        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        event.status = status;
        await event.save();

        return res.status(200).json({
            success: true,
            message: `Event ${status} successfully`,
            event
        });

    } catch (error) {
        console.error("Update Event Status Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update event status"
        });
    }
};
// EXPORT FUNCTIONS
module.exports = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
    searchEvents,
    getPendingEvents,
    updateEventStatus,
    getMyEvents
};