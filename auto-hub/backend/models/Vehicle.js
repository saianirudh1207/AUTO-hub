
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    brand: {
      type: String,
      required: [true, "Vehicle brand is required"],
      trim: true,
    },

    model: {
      type: String,
      required: [true, "Vehicle model is required"],
      trim: true,
    },

    registration: {
      type: String,
      required: [true, "Registration number is required"],
      uppercase: true,
      trim: true,
    },

    year: {
      type: Number,
      required: true,
      min: 1900,
    },

    fuel: {
      type: String,
      enum: ["Petrol", "Diesel", "CNG", "Electric", "Hybrid", "Other"],
      required: true,
    },

    color: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate registration numbers for the same owner
vehicleSchema.index(
  { owner: 1, registration: 1 },
  { unique: true }
);

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

module.exports = Vehicle;
