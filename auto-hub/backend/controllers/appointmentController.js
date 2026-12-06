
const Appointment = require("../models/Appointment");
const Vehicle = require("../models/Vehicle");
const Service = require("../models/Service");
const User = require("../models/User");

// CUSTOMER: Book an appointment
const createAppointment = async (req, res) => {
  try {
    const {
      vehicleId,
      serviceId,
      workshopId,
      appointmentDate,
      appointmentTime,
    } = req.body;

    if (
      !vehicleId ||
      !serviceId ||
      !workshopId ||
      !appointmentDate ||
      !appointmentTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all appointment details.",
      });
    }

    const vehicle = await Vehicle.findOne({
      _id: vehicleId,
      owner: req.user._id,
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found in your account.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      available: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service is not available.",
      });
    }

    const workshop = await User.findOne({
      _id: workshopId,
      role: "workshop",
    });

    if (!workshop) {
      return res.status(404).json({
        success: false,
        message: "Workshop not found.",
      });
    }

    const date = new Date(appointmentDate);

    if (Number.isNaN(date.getTime()) || date < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future appointment date.",
      });
    }

    // Check whether the selected slot is already booked
    const existingAppointment = await Appointment.findOne({
      workshop: workshopId,
      appointmentDate: date,
      appointmentTime,
      status: { $nin: ["Rejected", "Cancelled"] },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked.",
      });
    }

    const appointment = await Appointment.create({
      customer: req.user._id,
      vehicle: vehicleId,
      service: serviceId,
      workshop: workshopId,
      appointmentDate: date,
      appointmentTime,
    });

    const populatedAppointment = await Appointment.findById(
      appointment._id
    )
      .populate("customer", "name email phone")
      .populate("vehicle")
      .populate("service")
      .populate("workshop", "name email");

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully.",
      appointment: populatedAppointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CUSTOMER: View own appointments
const getCustomerAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      customer: req.user._id,
    })
      .populate("vehicle")
      .populate("service")
      .populate("workshop", "name email")
      .populate("payment")
      .sort({ appointmentDate: -1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CUSTOMER: Cancel own appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (["Completed", "Cancelled", "Rejected"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled.",
      });
    }

    if (appointment.paid) {
      return res.status(400).json({
        success: false,
        message: "A paid appointment cannot be cancelled through this API.",
      });
    }

    appointment.status = "Cancelled";
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// WORKSHOP: View appointments assigned to this workshop
const getWorkshopAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      workshop: req.user._id,
    })
      .populate("customer", "name email phone")
      .populate("vehicle")
      .populate("service")
      .populate("payment")
      .sort({ appointmentDate: 1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// WORKSHOP: Accept or reject an appointment
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["Accepted", "Rejected", "In Progress", "Completed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      workshop: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (["Cancelled", "Rejected", "Completed"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment can no longer be updated.",
      });
    }

    if (status === "In Progress" && appointment.status !== "Accepted") {
      return res.status(400).json({
        success: false,
        message: "Accept the appointment before starting the service.",
      });
    }

    if (status === "Completed" && !appointment.paid) {
      return res.status(400).json({
        success: false,
        message: "Payment must be completed before marking the service completed.",
      });
    }

    appointment.status = status;
    await appointment.save();

    res.json({
      success: true,
      message: `Appointment status updated to ${status}.`,
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// WORKSHOP: Approve the final bill amount
const approveAppointmentBill = async (req, res) => {
  try {
    const { approvedAmount } = req.body;

    if (
      approvedAmount === undefined ||
      !Number.isFinite(Number(approvedAmount)) ||
      Number(approvedAmount) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid bill amount.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      workshop: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (!["Accepted", "In Progress"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "Accept the appointment before approving its bill.",
      });
    }

    if (appointment.paid) {
      return res.status(400).json({
        success: false,
        message: "This appointment has already been paid.",
      });
    }

    appointment.approvedAmount = Number(approvedAmount);
    appointment.billApproved = true;

    await appointment.save();

    res.json({
      success: true,
      message: "Bill approved successfully.",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createAppointment,
  getCustomerAppointments,
  cancelAppointment,
  getWorkshopAppointments,
  updateAppointmentStatus,
  approveAppointmentBill,
};
