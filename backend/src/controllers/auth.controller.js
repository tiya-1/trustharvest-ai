const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");


// ========================================
// REGISTER USER
// ========================================

const registerUser = async (req, res) => {
    try {
        const {
            name,
            phone,
            email,
            password,
            role,
            khatoniNumber,
            district
        } = req.body;

        // 1. Check required fields
        if (!name || !phone || !password || !role) {
            return res.status(400).json({
                message:
                    "Name, phone, password and role are required"
            });
        }

        // 2. Check role
        if (!["FARMER", "OWNER"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        // 3. Check if phone already exists
        const existingUser = await User.findOne({
            phone
        });

        if (existingUser) {
            return res.status(409).json({
                message:
                    "Phone number already registered"
            });
        }

        // 4. Hash password
        const hashedPassword =
            await bcrypt.hash(password, 10);

        // 5. Prepare user data
        const userData = {
            name,
            phone,
            password: hashedPassword,
            role,
            // Agar role FARMER hai, tabhi Khatoni aur District save ho
            khatoniNumber: role === "FARMER" && khatoniNumber ? khatoniNumber.trim() : "",
            district: role === "FARMER" && district ? district.trim() : ""
        };

        // IMPORTANT:
        // Only save email when user actually provides one.
        // Do NOT save email: "" because email is unique.
        if (email && email.trim() !== "") {
            userData.email =
                email.trim().toLowerCase();
        }

        // 6. Create user
        const user = await User.create(userData);

        // 7. Send response
        res.status(201).json({
            message:
                "User registered successfully",

            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                role: user.role,
                khatoniNumber: user.khatoniNumber,
                district: user.district
            }
        });

    } catch (error) {
        console.error("Register error:", error);

        // Handle duplicate email
        if (error.code === 11000) {

            if (error.keyPattern?.email) {
                return res.status(409).json({
                    message:
                        "Email is already registered"
                });
            }

            if (error.keyPattern?.phone) {
                return res.status(409).json({
                    message:
                        "Phone number already registered"
                });
            }
        }

        res.status(500).json({
            message: "Server error"
        });
    }
};


// ========================================
// LOGIN USER
// ========================================

const loginUser = async (req, res) => {
    try {
        const {
            phone,
            password
        } = req.body;

        // 1. Check required fields
        if (!phone || !password) {
            return res.status(400).json({
                message:
                    "Phone and password are required"
            });
        }

        // 2. Find user
        const user = await User.findOne({
            phone
        });

        if (!user) {
            return res.status(401).json({
                message:
                    "Invalid phone or password"
            });
        }

        // 3. Compare password
        const isPasswordCorrect =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message:
                    "Invalid phone or password"
            });
        }

        // 4. Check account status
        if (user.accountStatus !== "ACTIVE") {
            return res.status(403).json({
                message:
                    "Your account is suspended"
            });
        }

        // 5. Create JWT
        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        // 6. Send response
        res.status(200).json({
            message: "Login successful",

            token,

            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// ========================================
// EXPORTS
// ========================================

module.exports = {
    registerUser,
    loginUser
};