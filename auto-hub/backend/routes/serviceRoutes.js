
const express = require("express");
const router = express.Router();

const {
  getServices,
  getAllServices,
  addService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");

const {
  protect,
  workshopOnly,
} = require("../middleware/authMiddleware");

// Public/customer catalogue
router.get("/", getServices);

// Workshop-only management
router.get("/manage", protect, workshopOnly, getAllServices);
router.post("/", protect, workshopOnly, addService);
router.put("/:id", protect, workshopOnly, updateService);
router.delete("/:id", protect, workshopOnly, deleteService);

module.exports = router;
