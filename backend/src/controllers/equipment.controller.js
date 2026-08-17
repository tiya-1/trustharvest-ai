const Equipment = require("../models/equipment.model");


// ========================================
// CREATE EQUIPMENT
// OWNER ONLY
// ========================================

const createEquipment = async (req, res) => {
    try {
        const {
            name,
            category,
            description,
            pricePerDay,
            location,
            images,
        } = req.body;

        // Validate required fields
        if (
            !name ||
            !category ||
            !description ||
            pricePerDay === undefined ||
            !location ||
            !location.city ||
            !location.state
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const equipment = await Equipment.create({
            name,
            category,
            description,
            pricePerDay,
            location,

            images: images || [],

            // Logged-in owner from JWT
            owner: req.user.userId,

            // Admin is not implemented yet
            status: "APPROVED",

            availability: "AVAILABLE",
        });

        return res.status(201).json({
            success: true,
            message: "Equipment added successfully",
            equipment,
        });

    } catch (error) {
        console.error("Create equipment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add equipment",
        });
    }
};


// ========================================
// GET ALL APPROVED EQUIPMENT
// PUBLIC / FARMER
// ========================================

const getAllEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.find({
            status: "APPROVED",
        })
            .populate("owner", "name phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: equipment.length,
            equipment,
        });

    } catch (error) {
        console.error("Get all equipment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch equipment",
        });
    }
};


// ========================================
// GET SINGLE EQUIPMENT
// ========================================

const getEquipmentById = async (req, res) => {
    try {
        const equipment = await Equipment.findById(
            req.params.id
        ).populate("owner", "name phone");

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: "Equipment not found",
            });
        }

        return res.status(200).json({
            success: true,
            equipment,
        });

    } catch (error) {
        console.error("Get equipment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch equipment",
        });
    }
};


// ========================================
// GET MY EQUIPMENT
// OWNER ONLY
// ========================================

const getMyEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.find({
            owner: req.user.userId,
        }).sort({
            createdAt: -1,
        });

        return res.status(200).json({
            success: true,
            count: equipment.length,
            equipment,
        });

    } catch (error) {
        console.error("Get my equipment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your equipment",
        });
    }
};


// ========================================
// UPDATE EQUIPMENT
// OWNER ONLY
// ========================================

const updateEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.findById(
            req.params.id
        );

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: "Equipment not found",
            });
        }

        // Check ownership
        if (
            equipment.owner.toString() !==
            req.user.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "You are not allowed to update this equipment",
            });
        }

        const {
            name,
            category,
            description,
            pricePerDay,
            location,
            images,
            availability,
        } = req.body;


        // Update only provided fields

        if (name !== undefined) {
            equipment.name = name;
        }

        if (category !== undefined) {
            equipment.category = category;
        }

        if (description !== undefined) {
            equipment.description = description;
        }

        if (pricePerDay !== undefined) {
            equipment.pricePerDay = pricePerDay;
        }

        if (location !== undefined) {
            equipment.location = location;
        }

        if (images !== undefined) {
            equipment.images = images;
        }

        if (availability !== undefined) {
            equipment.availability = availability;
        }

        await equipment.save();

        return res.status(200).json({
            success: true,
            message: "Equipment updated successfully",
            equipment,
        });

    } catch (error) {
        console.error("Update equipment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update equipment",
        });
    }
};


// ========================================
// DELETE EQUIPMENT
// OWNER ONLY
// ========================================

const deleteEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.findById(
            req.params.id
        );

        if (!equipment) {
            return res.status(404).json({
                success: false,
                message: "Equipment not found",
            });
        }

        // Check ownership
        if (
            equipment.owner.toString() !==
            req.user.userId.toString()
        ) {
            return res.status(403).json({
                success: false,
                message:
                    "You are not allowed to delete this equipment",
            });
        }

        await equipment.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Equipment deleted successfully",
        });

    } catch (error) {
        console.error("Delete equipment error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete equipment",
        });
    }
};


// ========================================
// EXPORTS
// ========================================

module.exports = {
    createEquipment,
    getAllEquipment,
    getEquipmentById,
    getMyEquipment,
    updateEquipment,
    deleteEquipment,
};