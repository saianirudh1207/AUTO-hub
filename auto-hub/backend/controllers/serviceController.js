
const Service = require("../models/Service");

// GET ALL AVAILABLE SERVICES
const getServices = async (req, res) => {
  try {
    const services = await Service.find({ available: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch services",
    });
  }
};

// GET ALL SERVICES FOR WORKSHOP
const getAllServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch services",
    });
  }
};

// ADD SERVICE
const addService = async (req, res) => {
  try {
    const { name, category, price, duration, description } = req.body;

    if (!name || !category || price === undefined || !duration) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required service details",
      });
    }

    const amount = Number(price);

    if (!Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid service price",
      });
    }

    const service = await Service.create({
      name,
      category,
      price: amount,
      duration,
      description: description || "",
      available: true,
    });

    res.status(201).json({
      success: true,
      message: "Service added successfully",
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add service",
    });
  }
};

// UPDATE SERVICE
const updateService = async (req, res) => {
  try {
    const updates = {};
    const allowedFields = [
      "name",
      "category",
      "price",
      "duration",
      "description",
      "available",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid service price",
        });
      }
    }

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update service",
    });
  }
};

// DELETE SERVICE
const deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete service",
    });
  }
};

module.exports = {
  getServices,
  getAllServices,
  addService,
  updateService,
  deleteService,
};
