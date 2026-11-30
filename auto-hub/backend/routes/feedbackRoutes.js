
const express = require("express");
const router = express.Router();

const {
  addFeedback,
  getCustomerFeedback,
  getWorkshopFeedback,
} = require("../controllers/feedbackController");

const {
  protect,
  customerOnly,
  workshopOnly,
} = require("../middleware/authMiddleware");

// Customer routes
router.post("/", protect, customerOnly, addFeedback);
router.get("/my", protect, customerOnly, getCustomerFeedback);

// Workshop route
router.get("/workshop", protect, workshopOnly, getWorkshopFeedback);

module.exports = router;
