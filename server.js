
const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const db = require("./db");

// Import API routes
const menuRoutes = require("./routes/menuRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Render assigns a port automatically.
// Locally, the application uses port 3000.
const PORT = process.env.PORT || 3000;

// SECURITY MIDDLEWARE
app.use(helmet());

// API RATE LIMITING
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// GENERAL MIDDLEWARE
app.use(express.json({ limit: "100kb" }));

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/contact", contactRoutes);

// SERVE FRONTEND FILES
app.use(express.static("public"));

// 404 ERROR HANDLER
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found."
    });
});

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
    console.error("Server error:", err);

    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        "body" in err
    ) {
        return res.status(400).json({
            message: "Invalid JSON request."
        });
    }

    return res.status(500).json({
        message: "Internal server error."
    });
});

// START SERVER AFTER DATABASE CONNECTION
async function startServer() {
    try {
        await db.ready;

        app.listen(PORT, () => {
            console.log(
                `Brew & Bite server running on port ${PORT}`
            );
        });

    } catch (error) {
        console.error(
            "Unable to start Brew & Bite because MySQL is unavailable."
        );

        process.exit(1);
    }
}

startServer();
