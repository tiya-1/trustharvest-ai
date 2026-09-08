const User = require("../models/user.model");
const bcrypt = require("bcryptjs");

// Helper to safely extract user ID regardless of middleware structure
const getUserIdFromReq = (req) => {
  if (!req.user) return null;
  return req.user.userId || req.user._id || req.user.id;
};

// ===============================
// GET PROFILE
// ===============================
const getProfile = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);

    if (!userId) {
      return res.status(401).json({ message: "Not authorized, user ID missing" });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile accessed successfully",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      message: "Failed to fetch profile",
    });
  }
};

// ===============================
// UPDATE PROFILE
// ===============================
const updateProfile = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    // Naye fields yahan destructure kiye hain
    const { name, email, profileImage, location, khatoniNumber, district } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      user.name = trimmedName;
    }

    if (email !== undefined) {
      const trimmedEmail = String(email).trim().toLowerCase();
      if (trimmedEmail === "") {
        user.email = undefined;
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedEmail)) {
          return res.status(400).json({ message: "Please enter a valid email address" });
        }

        const existingUser = await User.findOne({
          email: trimmedEmail,
          _id: { $ne: userId },
        });

        if (existingUser) {
          return res.status(400).json({ message: "Email is already in use" });
        }

        user.email = trimmedEmail;
      }
    }

    if (profileImage !== undefined) {
      user.profileImage = String(profileImage).trim();
    }

    if (location !== undefined) {
      user.location = {
        city: location.city !== undefined ? String(location.city).trim() : user.location?.city || "",
        state: location.state !== undefined ? String(location.state).trim() : user.location?.state || "",
      };
    }

    // --- Farmer ke liye Khatoni aur District update karne ka logic ---
    if (khatoniNumber !== undefined) {
      user.khatoniNumber = String(khatoniNumber).trim();
    }

    if (district !== undefined) {
      user.district = String(district).trim();
    }

    await user.save();

    const updatedUser = await User.findById(userId).select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    if (error.code === 11000) {
      if (error.keyPattern?.email) {
        return res.status(400).json({ message: "Email is already in use" });
      }
      if (error.keyPattern?.phone) {
        return res.status(400).json({ message: "Phone number is already in use" });
      }
    }
    res.status(500).json({ message: "Failed to update profile" });
  }
};

// ===============================
// CHANGE PASSWORD
// ===============================
const changePassword = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Failed to change password" });
  }
};

// ===============================
// TOGGLE WISHLIST
// ===============================
const toggleWishlist = async (req, res) => {
  try {
    const userId = getUserIdFromReq(req);
    const equipmentId = req.params.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.wishlist) {
      user.wishlist = [];
    }

    const index = user.wishlist.findIndex((item) => item.toString() === equipmentId);

    if (index > -1) {
      user.wishlist.splice(index, 1); // Remove from wishlist
    } else {
      user.wishlist.push(equipmentId); // Add to wishlist
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Wishlist updated successfully",
      wishlist: user.wishlist,
    });
  } catch (error) {
    console.error("Toggle wishlist error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update wishlist",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  toggleWishlist,
};