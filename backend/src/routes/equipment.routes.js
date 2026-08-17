const express = require("express");

const {
    createEquipment,
    getAllEquipment,
    getEquipmentById,
    getMyEquipment,
    updateEquipment,
    deleteEquipment,
} = require("../controllers/equipment.controller");

const protect = require("../middleware/auth.middleware");
const authorize = require("../middleware/role.middleware");

const router = express.Router();


// ================================
// PUBLIC ROUTES
// ================================

// Get all approved equipment
router.get("/", getAllEquipment);


// ================================
// OWNER ROUTES
// ================================

// Get logged-in owner's equipment
router.get(
    "/my-equipment",
    protect,
    authorize("OWNER"),
    getMyEquipment
);


// Add equipment
router.post(
    "/",
    protect,
    authorize("OWNER"),
    createEquipment
);


// Update equipment
router.put(
    "/:id",
    protect,
    authorize("OWNER"),
    updateEquipment
);


// Delete equipment
router.delete(
    "/:id",
    protect,
    authorize("OWNER"),
    deleteEquipment
);


// Get single equipment
// Keep this LAST because :id could otherwise match
// "my-equipment"
router.get("/:id", getEquipmentById);


module.exports = router;