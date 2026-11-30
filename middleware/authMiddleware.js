
const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = (req, res, next) => {

    // Check whether JWT secret is configured
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing.");

        return res.status(500).json({
            message: "Authentication service is not configured."
        });
    }

    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Please login as admin."
        });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Authentication token is missing."
        });
    }

    try {

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Verify administrator role and username
        if (
            decoded.role !== "admin" ||
            decoded.username !== process.env.ADMIN_USERNAME
        ) {
            return res.status(403).json({
                message: "Access denied. Admin privileges required."
            });
        }

        // Store verified admin information
        req.admin = decoded;

        // Continue to the requested API
        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });

    }

};

module.exports = authMiddleware;
