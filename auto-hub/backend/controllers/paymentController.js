
const Payment = require("../models/Payment");
const Appointment = require("../models/Appointment");

// CUSTOMER: Make a demo UPI or Card payment
const makePayment = async (req, res) => {
  try {
    const { appointmentId, paymentMethod, transactionId } = req.body;

    if (!appointmentId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID and payment method are required.",
      });
    }

    if (!["UPI", "Card"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Customers can use UPI or Card. Cash is recorded by the workshop.",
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

    if (!appointment.billApproved || appointment.approvedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "The workshop must approve the bill before payment.",
      });
    }

    if (appointment.paid) {
      return res.status(400).json({
        success: false,
        message: "This appointment has already been paid.",
      });
    }

    // Demo payment: this does not contact a real bank or payment gateway.
    const payment = await Payment.create({
      appointment: appointment._id,
      customer: req.user._id,
      amount: appointment.approvedAmount,
      paymentMethod,
      transactionId: transactionId || `DEMO-${Date.now()}`,
      paymentStatus: "Success",
      paidAt: new Date(),
    });

    appointment.paid = true;
    appointment.payment = payment._id;

    await appointment.save();

    res.status(201).json({
      success: true,
      message: "Demo payment completed successfully.",
      payment,
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// WORKSHOP: Record cash payment received in person
const recordCashPayment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: "Appointment ID is required.",
      });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      workshop: req.user._id,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (!appointment.billApproved || appointment.approvedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Approve the bill before recording payment.",
      });
    }

    if (appointment.paid) {
      return res.status(400).json({
        success: false,
        message: "This appointment has already been paid.",
      });
    }

    const payment = await Payment.create({
      appointment: appointment._id,
      customer: appointment.customer,
      amount: appointment.approvedAmount,
      paymentMethod: "Cash",
      transactionId: `CASH-${Date.now()}`,
      paymentStatus: "Success",
      paidAt: new Date(),
    });

    appointment.paid = true;
    appointment.payment = payment._id;

    await appointment.save();

    res.status(201).json({
      success: true,
      message: "Cash payment recorded successfully.",
      payment,
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CUSTOMER: View own payment history
const getCustomerPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      customer: req.user._id,
    })
      .populate("appointment")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// WORKSHOP: View payments for its appointments
const getWorkshopPayments = async (req, res) => {
  try {
    const workshopAppointments = await Appointment.find({
      workshop: req.user._id,
    }).select("_id");

    const appointmentIds = workshopAppointments.map(
      (appointment) => appointment._id
    );

    const payments = await Payment.find({
      appointment: { $in: appointmentIds },
    })
      .populate("customer", "name email phone")
      .populate("appointment")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  makePayment,
  recordCashPayment,
  getCustomerPayments,
  getWorkshopPayments,
};
