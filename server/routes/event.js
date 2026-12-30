const express = require("express");
const router = express.Router();
const {protect, admin} = require("../middleware/auth");
const {getAllEvents, getEventById, createEvent, updateEvent, deleteEvent} = require("../controller/eventController.js") 

// Get All Events
router.get('/', getAllEvents);

// Get Event by ID
router.get("/:id", getEventById);

//Create Event (Admin only)
router.post("/", protect, admin, createEvent);

//Delete Event (Admin Only)
router.delete("/:id",protect, admin, deleteEvent);

//Update Event (Admin Only)
router.put("/:id",protect, admin, updateEvent);

module.exports = router;