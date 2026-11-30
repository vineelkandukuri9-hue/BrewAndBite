
const express = require("express");
const router = express.Router();

const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");


// ==========================================
// POST: Create a new reservation
// PUBLIC API
// ==========================================

router.post("/", (req, res) => {

    const {
        customer_name,
        email,
        phone,
        reservation_date,
        reservation_time,
        guests,
        special_request
    } = req.body;

    // Validate required fields
    if (
        typeof customer_name !== "string" ||
        typeof email !== "string" ||
        typeof phone !== "string" ||
        typeof reservation_date !== "string" ||
        typeof reservation_time !== "string" ||
        guests === undefined ||
        guests === null
    ) {
        return res.status(400).json({
            message: "Please provide all required reservation details."
        });
    }

    // Validate customer name
    if (
        customer_name.trim().length === 0 ||
        customer_name.trim().length > 100
    ) {
        return res.status(400).json({
            message: "Customer name must contain 1 to 100 characters."
        });
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        email.length > 100 ||
        !emailPattern.test(email.trim())
    ) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        });
    }

    // Validate phone number
    const phonePattern = /^\d{10,15}$/;

    if (!phonePattern.test(phone.trim())) {
        return res.status(400).json({
            message: "Phone number must contain 10 to 15 digits."
        });
    }

    // Validate reservation date
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(reservation_date)) {
        return res.status(400).json({
            message: "Date must use YYYY-MM-DD format."
        });
    }

    const dateParts = reservation_date.split("-").map(Number);

    const checkDate = new Date(Date.UTC(
        dateParts[0],
        dateParts[1] - 1,
        dateParts[2]
    ));

    if (
        checkDate.getUTCFullYear() !== dateParts[0] ||
        checkDate.getUTCMonth() !== dateParts[1] - 1 ||
        checkDate.getUTCDate() !== dateParts[2]
    ) {
        return res.status(400).json({
            message: "Please enter a valid reservation date."
        });
    }

    // Validate reservation time
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

    if (!timePattern.test(reservation_time)) {
        return res.status(400).json({
            message: "Please enter a valid time in HH:MM format."
        });
    }

    // Validate number of guests
    if (
        !Number.isInteger(Number(guests)) ||
        Number(guests) < 1
    ) {
        return res.status(400).json({
            message: "Number of guests must be a positive whole number."
        });
    }

    // Validate optional special request
    if (
        special_request !== undefined &&
        special_request !== null &&
        typeof special_request !== "string"
    ) {
        return res.status(400).json({
            message: "Special request must be text."
        });
    }

    const sql = `
        INSERT INTO reservations
        (
            customer_name,
            email,
            phone,
            reservation_date,
            reservation_time,
            guests,
            special_request
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        customer_name.trim(),
        email.trim(),
        phone.trim(),
        reservation_date,
        reservation_time,
        Number(guests),
        special_request ? special_request.trim() || null : null
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            console.error("Error creating reservation:", err);

            return res.status(500).json({
                message: "Failed to create reservation."
            });
        }

        res.status(201).json({
            message: "Reservation created successfully!",
            reservationId: result.insertId
        });

    });

});


// ==========================================
// GET: View all reservations
// ADMIN ONLY
// ==========================================

router.get("/", authMiddleware, (req, res) => {

    const sql = `
        SELECT * FROM reservations
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("Error fetching reservations:", err);

            return res.status(500).json({
                message: "Failed to fetch reservations."
            });
        }

        res.json(results);

    });

});


// ==========================================
// PUT: Update reservation status
// ADMIN ONLY
// ==========================================

router.put("/:id/status", authMiddleware, (req, res) => {

    const { id } = req.params;
    const { status } = req.body;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid reservation ID."
        });
    }

    const allowedStatuses = [
        "Pending",
        "Confirmed",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            message: "Invalid reservation status."
        });
    }

    const sql = `
        UPDATE reservations
        SET status = ?
        WHERE id = ?
    `;

    db.query(sql, [status, id], (err, result) => {

        if (err) {
            console.error("Error updating reservation:", err);

            return res.status(500).json({
                message: "Failed to update reservation."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Reservation not found or status unchanged."
            });
        }

        res.json({
            message: "Reservation status updated successfully!",
            reservationId: id,
            status: status
        });

    });

});


// ==========================================
// DELETE: Delete a reservation
// ADMIN ONLY
// ==========================================

router.delete("/:id", authMiddleware, (req, res) => {

    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid reservation ID."
        });
    }

    const sql = `
        DELETE FROM reservations
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error("Error deleting reservation:", err);

            return res.status(500).json({
                message: "Failed to delete reservation."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Reservation not found."
            });
        }

        res.json({
            message: "Reservation deleted successfully!",
            reservationId: id
        });

    });

});


module.exports = router;
