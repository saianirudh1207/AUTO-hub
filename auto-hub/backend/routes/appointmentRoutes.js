
const express = require("express");
const router = express.Router();

const {
  createAppointment,
  getCustomerAppointments,
  cancelAppointment,
  getWorkshopAppointments,
  updateAppointmentStatus,
  approveAppointmentBill,
} = require("../controllers/appointmentController");

const {
  protect,
  customerOnly,
  workshopOnly,
} = require("../middleware/authMiddleware");

// Customer routes
router.post("/", protect, customerOnly, createAppointment);
router.get("/my", protect, customerOnly, getCustomerAppointments);
router.put("/:id/cancel", protect, customerOnly, cancelAppointment);

// Workshop routes
router.get("/workshop", protect, workshopOnly, getWorkshopAppointments);
router.put("/:id/status", protect, workshopOnly, updateAppointmentStatus);
router.put("/:id/approve-bill", protect, workshopOnly, approveAppointmentBill);

module.exports = router;
