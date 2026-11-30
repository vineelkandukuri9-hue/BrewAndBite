
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");

require("dotenv").config();

const router = express.Router();


// Limit login attempts to 5 per 15 minutes
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many login attempts. Please try again later."
    }
});


// POST: Admin Login
router.post("/login", loginLimiter, async (req, res) => {

    try {

        const { username, password } = req.body;

        // Check whether username and password are provided
        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required."
            });
        }

        // Check whether admin configuration exists
        if (
            !process.env.ADMIN_USERNAME ||
            !process.env.ADMIN_PASSWORD_HASH ||
            !process.env.JWT_SECRET
        ) {
            console.error("Admin login configuration is missing.");

            return res.status(500).json({
                message: "Login service is not configured."
            });
        }

        // Verify admin username
        if (username !== process.env.ADMIN_USERNAME) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        // Compare entered password with stored bcrypt hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid username or password."
            });
        }

        // Generate JWT authentication token
        const token = jwt.sign(
            {
                username: process.env.ADMIN_USERNAME,
                role: "admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        // Send successful login response
        return res.status(200).json({
            message: "Admin login successful!",
            token: token,
            admin: {
                username: process.env.ADMIN_USERNAME,
                role: "admin"
            }
        });

    } catch (error) {

        console.error("Admin login error:", error);

        return res.status(500).json({
            message: "An error occurred during login."
        });

    }

});


module.exports = router;
