
const Feedback = require("../models/Feedback");
const Appointment = require("../models/Appointment");

// CUSTOMER: Submit feedback for a completed appointment
const addFeedback = async (req, res) => {
  try {
    const { appointmentId, rating, comment } = req.body;

    if (!appointmentId || rating === undefined) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID and rating are required.",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      customer: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.status !== "Completed") {
      return res.status(400).json({
        success: false,
        message: "Feedback can only be submitted after service completion.",
      });
    }

    const existingFeedback = await Feedback.findOne({
      appointment: appointmentId,
    });

    if (existingFeedback) {
      return res.status(409).json({
        success: false,
        message: "Feedback has already been submitted for this appointment.",
      });
    }

    const feedback = await Feedback.create({
      customer: req.user._id,
      appointment: appointmentId,
      rating: numericRating,
      comment: comment || "",
    });

    const populatedFeedback = await Feedback.findById(feedback._id)
      .populate("customer", "name email")
      .populate("appointment");

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      feedback: populatedFeedback,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Feedback already exists for this appointment.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CUSTOMER: View own feedback
const getCustomerFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({
      customer: req.user._id,
    })
      .populate("appointment")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// WORKSHOP: View feedback for its appointments
const getWorkshopFeedback = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      workshop: req.user._id,
    }).select("_id");

    const appointmentIds = appointments.map(
      (appointment) => appointment._id
    );

    const feedback = await Feedback.find({
      appointment: { $in: appointmentIds },
    })
      .populate("customer", "name email")
      .populate("appointment")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addFeedback,
  getCustomerFeedback,
  getWorkshopFeedback,
};
