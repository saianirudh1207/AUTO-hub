
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Import models
const User = require("./models/User");

// Import routes
const authRoutes = require("./routes/authRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");

// Import authentication middleware
const {
  protect,
  customerOnly,
  workshopOnly,
} = require("./middleware/authMiddleware");

const app = express();

// Middleware
app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://auto-hub-khaki.vercel.app",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to Auto Hub Backend API");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// User profile route
app.get("/api/auth/profile", protect, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
    },
  });
});

// Vehicle routes
app.use("/api/vehicles", vehicleRoutes);

// Service routes
app.use("/api/services", serviceRoutes);

// Appointment routes
app.use("/api/appointments", appointmentRoutes);

// Payment routes
app.use("/api/payments", paymentRoutes);

// Feedback routes
app.use("/api/feedback", feedbackRoutes);

// Get registered workshops for appointment booking
app.get("/api/workshops", async (req, res) => {
  try {
    const workshops = await User.find({
      role: "workshop",
    }).select("name email phone");

    res.json({
      success: true,
      count: workshops.length,
      workshops,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Customer test route
app.get("/api/customer/test", protect, customerOnly, (req, res) => {
  res.json({
    success: true,
    message: "Customer access granted",
  });
});

// Workshop test route
app.get("/api/workshop/test", protect, workshopOnly, (req, res) => {
  res.json({
    success: true,
    message: "Workshop access granted",
  });
});

// Handle invalid routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Auto Hub server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
