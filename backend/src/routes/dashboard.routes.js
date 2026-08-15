const express = require("express");

const router = express.Router();

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

router.get(
    "/farmer",
    protect,
    authorize("FARMER"),
    (req, res) => {
        res.json({
            message: "Welcome to Farmer Dashboard",
            user: req.user
        });
    }
);

router.get(
    "/owner",
    protect,
    authorize("OWNER"),
    (req, res) => {
        res.json({
            message: "Welcome to Owner Dashboard",
            user: req.user
        });
    }
);

router.get(
    "/admin",
    protect,
    authorize("ADMIN"),
    (req, res) => {
        res.json({
            message: "Welcome to Admin Dashboard",
            user: req.user
        });
    }
);

module.exports = router;