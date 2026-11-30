
const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

require("./db");

// Import API routes
const menuRoutes = require("./routes/menuRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const contactRoutes = require("./routes/contactRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

const PORT = 3000;


// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

app.use(helmet());


// ==========================================
// API RATE LIMITING
// ==========================================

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


// ==========================================
// GENERAL MIDDLEWARE
// ==========================================

app.use(express.json());


// ==========================================
// API ROUTES
// ==========================================

// Admin Authentication API
app.use("/api/auth", authRoutes);

// Menu API
app.use("/api/menu", menuRoutes);

// Reservation API
app.use("/api/reservations", reservationRoutes);

// Contact API
app.use("/api/contact", contactRoutes);


// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {

    res.send("Welcome to Brew & Bite Restaurant!");

});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {

    console.log(
        `Brew & Bite server running at http://localhost:${PORT}`
    );

});
