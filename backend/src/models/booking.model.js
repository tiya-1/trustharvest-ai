const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: "Equipment", required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  paymentStatus: { type: String, default: "PAID" },
  status: { type: String, default: "CONFIRMED" }
}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);