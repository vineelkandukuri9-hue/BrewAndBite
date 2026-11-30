
const express = require("express");
const router = express.Router();

const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");


// ==========================================
// POST: CREATE A NEW RESERVATION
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
        (
            typeof special_request !== "string" ||
            special_request.length > 1000
        )
    ) {
        return res.status(400).json({
            message: "Special request must be text and must not exceed 1000 characters."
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

        return res.status(201).json({
            message: "Reservation created successfully!",
            reservationId: result.insertId
        });

    });

});


// ==========================================
// GET: VIEW ALL RESERVATIONS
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

        return res.status(200).json(results);

    });

});


// ==========================================
// PUT: UPDATE RESERVATION STATUS
// ADMIN ONLY
// ==========================================

router.put("/:id/status", authMiddleware, (req, res) => {

    const { id } = req.params;
    const { status } = req.body;

    // Validate reservation ID
    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid reservation ID."
        });
    }

    // Validate status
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

    // First check whether the reservation exists
    db.query(
        "SELECT id FROM reservations WHERE id = ?",
        [id],
        (checkError, rows) => {

            if (checkError) {
                console.error("Reservation lookup error:", checkError);

                return res.status(500).json({
                    message: "Unable to check reservation."
                });
            }

            if (rows.length === 0) {
                return res.status(404).json({
                    message: "Reservation not found."
                });
            }

            // Update reservation status
            const sql = `
                UPDATE reservations
                SET status = ?
                WHERE id = ?
            `;

            db.query(sql, [status, id], (err) => {

                if (err) {
                    console.error("Error updating reservation:", err);

                    return res.status(500).json({
                        message: "Failed to update reservation."
                    });
                }

                return res.status(200).json({
                    message: "Reservation status updated successfully!",
                    reservationId: id,
                    status: status
                });

            });

        }
    );

});


// ==========================================
// DELETE: DELETE A RESERVATION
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

        return res.status(200).json({
            message: "Reservation deleted successfully!",
            reservationId: id
        });

    });

});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
