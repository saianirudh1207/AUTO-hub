
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    workshop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    appointmentDate: {
      type: Date,
      required: true,
    },

    appointmentTime: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Confirmed",
        "Accepted",
        "In Progress",
        "Completed",
        "Rejected",
        "Cancelled",
      ],
      default: "Confirmed",
    },

    billApproved: {
      type: Boolean,
      default: false,
    },

    approvedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    paid: {
      type: Boolean,
      default: false,
    },

    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
