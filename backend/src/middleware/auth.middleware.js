const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // 1. Extract token from header
      token = req.headers.authorization.split(" ")[1];

      // 2. Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "your_jwt_secret_key"
      );

      // 3. Find user from database
      const user = await User.findById(decoded.id || decoded.userId || decoded._id).select("-password");

      if (!user) {
        return res.status(401).json({ success: false, message: "Not authorized, user not found" });
      }

      // 4. Attach BOTH the Mongoose user document AND explicit userId properties for controllers
      req.user = user;
      req.user.userId = user._id; // Ensures req.user.userId works seamlessly everywhere

      return next();
    } catch (error) {
      console.error("Auth error:", error);
      return res.status(401).json({ success: false, message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, no token provided" });
  }
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "User is not authenticated",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not authorized to access this resource",
      });
    }

    next();
  };
};

module.exports = protect;
module.exports.protect = protect;
module.exports.authorize = authorize;