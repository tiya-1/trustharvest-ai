const Booking = require("../models/booking.model");
const User = require("../models/user.model"); // User model ko import kiya hai saved/wishlist ke liye

// Create a new booking
const createBooking = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ 
        success: false, 
        message: "Authentication failed! Please logout and login again." 
      });
    }

    const { equipmentId, startDate, endDate, totalAmount, paymentMethod } = req.body;
    
    const newBooking = new Booking({
      farmer: req.user._id,
      equipment: equipmentId,
      startDate,
      endDate,
      totalAmount,
      paymentMethod: paymentMethod || "ONLINE",
      paymentStatus: "PAID",
      status: "CONFIRMED"
    });

    await newBooking.save();

    res.status(201).json({
      success: true,
      message: "Booking confirmed and saved to database successfully",
      booking: newBooking
    });
  } catch (error) {
    console.error("Booking creation error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all bookings for the logged-in farmer
const getUserBookings = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }

    const bookings = await Booking.find({ farmer: req.user._id })
      .populate("equipment")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// Get Farmer Dashboard Stats & Counts
// ==========================================
const getFarmerStats = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: "Not authorized" });
    }

    const userId = req.user._id;

    const bookings = await Booking.find({ farmer: userId });

    const activeRentals = bookings.filter(b => b.status === 'active' || b.status === 'CONFIRMED').length;
    const pendingRequests = bookings.filter(b => b.status === 'pending').length;
    const completedRentals = bookings.filter(b => b.status === 'completed' || b.status === 'COMPLETE').length;

    const user = await User.findById(userId);
    const savedEquipment = user?.wishlist?.length || user?.savedEquipment?.length || 0;

    res.status(200).json({
      success: true,
      activeRentals,
      pendingRequests,
      completedRentals,
      savedEquipment
    });
  } catch (error) {
    console.error("Stats fetching error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==========================================
// NEW: Mark Booking as Complete
// ==========================================
const markBookingComplete = async (req, res) => {
  try {
    const bookingId = req.params.id;

    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: bookingId, farmer: req.user._id }, // Security check: farmer apni hi booking complete kare
      { status: "completed" },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({ 
        success: false, 
        message: "Booking not found or unauthorized" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Booking marked as completed successfully", 
      booking: updatedBooking 
    });
  } catch (error) {
    console.error("Error marking booking complete:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { 
  createBooking, 
  getUserBookings, 
  getFarmerStats, 
  markBookingComplete 
};