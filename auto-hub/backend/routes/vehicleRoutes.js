
const express = require("express");
const router = express.Router();

const {
  addVehicle,
  getVehicles,
  updateVehicle,
  deleteVehicle,
} = require("../controllers/vehicleController");

const {
  protect,
  customerOnly,
} = require("../middleware/authMiddleware");

// All vehicle routes require customer authentication
router.use(protect, customerOnly);

router.post("/", addVehicle);

router.get("/", getVehicles);

router.put("/:id", updateVehicle);

router.delete("/:id", deleteVehicle);

module.exports = router;
