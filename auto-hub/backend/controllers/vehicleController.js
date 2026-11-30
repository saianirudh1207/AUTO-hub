
const Vehicle = require("../models/Vehicle");

// ADD VEHICLE
const addVehicle = async (req, res) => {
  try {
    const {
      brand,
      model,
      registration,
      year,
      fuel,
      color,
    } = req.body;

    if (!brand || !model || !registration || !year || !fuel) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required vehicle details",
      });
    }

    const vehicle = await Vehicle.create({
      owner: req.user._id,
      brand,
      model,
      registration: registration.trim().toUpperCase(),
      year,
      fuel,
      color,
    });

    res.status(201).json({
      success: true,
      message: "Vehicle added successfully",
      vehicle,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This registration number already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to add vehicle",
    });
  }
};

// GET CUSTOMER VEHICLES
const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({
      owner: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch vehicles",
    });
  }
};

// UPDATE VEHICLE
const updateVehicle = async (req, res) => {
  try {
    const allowedFields = [
      "brand",
      "model",
      "registration",
      "year",
      "fuel",
      "color",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.registration) {
      updates.registration = updates.registration.trim().toUpperCase();
    }

    const vehicle = await Vehicle.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Registration number already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to update vehicle",
    });
  }
};

// DELETE VEHICLE
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete vehicle",
    });
  }
};

module.exports = {
  addVehicle,
  getVehicles,
  updateVehicle,
  deleteVehicle,
};
