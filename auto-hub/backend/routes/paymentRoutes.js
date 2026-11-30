
const express = require("express");
const router = express.Router();

const {
  makePayment,
  recordCashPayment,
  getCustomerPayments,
  getWorkshopPayments,
} = require("../controllers/paymentController");

const {
  protect,
  customerOnly,
  workshopOnly,
} = require("../middleware/authMiddleware");

// Customer routes
router.post("/", protect, customerOnly, makePayment);
router.get("/my", protect, customerOnly, getCustomerPayments);

// Workshop routes
router.post("/cash", protect, workshopOnly, recordCashPayment);
router.get("/workshop", protect, workshopOnly, getWorkshopPayments);

module.exports = router;
