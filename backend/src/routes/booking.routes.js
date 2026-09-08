const express = require("express");
const router = express.Router();

// Controllers ko import karein
const { 
  createBooking, 
  getUserBookings, 
  getFarmerStats,
  markBookingComplete
} = require("../controllers/booking.controller");

// Auth middleware
const protect = require("../middleware/auth.middleware");

// GET /api/bookings/stats -> Dashboard stats fetch karne ke liye (Dynamic '/:id' route se upar hona zaroori hai)
router.get("/stats", protect, getFarmerStats);

// POST /api/bookings -> Nayi booking create karne ke liye
router.post("/", protect, createBooking);

// GET /api/bookings -> User ki saari bookings fetch karne ke liye
router.get("/", protect, getUserBookings);

// PUT /api/bookings/:id/complete -> Booking status ko completed karne ke liye
router.put("/:id/complete", protect, markBookingComplete);

module.exports = router;