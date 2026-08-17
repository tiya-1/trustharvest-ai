const mongoose = require("mongoose");

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "TRACTOR",
        "HARVESTER",
        "ROTAVATOR",
        "CULTIVATOR",
        "SEEDER",
        "OTHER",
      ],
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    pricePerDay: {
      type: Number,
      required: true,
      min: 0,
    },

    location: {
      city: {
        type: String,
        required: true,
        trim: true,
      },

      state: {
        type: String,
        required: true,
        trim: true,
      },
    },

    images: [
      {
        type: String,
      },
    ],

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
 //approved for now
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "APPROVED",
    },

    availability: {
      type: String,
      enum: ["AVAILABLE", "BOOKED", "UNAVAILABLE"],
      default: "AVAILABLE",
    },
  },
  {
    timestamps: true,
  }
);

const Equipment = mongoose.model(
  "Equipment",
  equipmentSchema
);

module.exports = Equipment;