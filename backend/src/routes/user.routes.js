const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth.middleware");

const {
  getProfile,
  updateProfile,
  changePassword,
  toggleWishlist,
} = require("../controllers/user.controller");

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put("/profile/change-password", protect, changePassword);
router.post("/wishlist/:id", protect, toggleWishlist);

module.exports = router;