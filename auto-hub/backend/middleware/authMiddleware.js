
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// Customer-only access
const customerOnly = (req, res, next) => {
  if (req.user && req.user.role === "customer") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Customer access only.",
  });
};

// Workshop-only access
const workshopOnly = (req, res, next) => {
  if (req.user && req.user.role === "workshop") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Workshop access only.",
  });
};

module.exports = {
  protect,
  customerOnly,
  workshopOnly,
};
