
const express = require("express");
const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// POST: Submit Contact Message (Public)
// ==========================================

router.post("/", (req, res) => {

    const { name, email, subject, message } = req.body;

    // Validate name
    if (
        typeof name !== "string" ||
        name.trim().length < 1 ||
        name.trim().length > 100
    ) {
        return res.status(400).json({
            message: "Name must contain 1 to 100 characters."
        });
    }

    // Validate email
    if (
        typeof email !== "string" ||
        email.trim().length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            message: "Please provide a valid email address."
        });
    }

    // Validate optional subject
    if (
        subject !== undefined &&
        (
            typeof subject !== "string" ||
            subject.trim().length > 150
        )
    ) {
        return res.status(400).json({
            message: "Subject must not exceed 150 characters."
        });
    }

    // Validate message
    if (
        typeof message !== "string" ||
        message.trim().length < 1 ||
        message.trim().length > 5000
    ) {
        return res.status(400).json({
            message: "Message must contain 1 to 5000 characters."
        });
    }

    // Insert contact message into MySQL
    const sql = `
        INSERT INTO contacts
        (name, email, subject, message)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name.trim(),
            email.trim(),
            subject !== undefined ? subject.trim() : null,
            message.trim()
        ],
        (err, result) => {

            if (err) {
                console.error("Contact submission error:", err);

                return res.status(500).json({
                    message: "Unable to submit your message."
                });
            }

            return res.status(201).json({
                message: "Contact message submitted successfully!",
                contactId: result.insertId
            });

        }
    );

});


// ==========================================
// GET: View All Contact Messages (Admin)
// ==========================================

router.get("/", authMiddleware, (req, res) => {

    const sql = `
        SELECT * FROM contacts
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("Contact retrieval error:", err);

            return res.status(500).json({
                message: "Unable to retrieve contact messages."
            });
        }

        return res.status(200).json(results);

    });

});


// ==========================================
// DELETE: Delete Contact Message (Admin)
// ==========================================

router.delete("/:id", authMiddleware, (req, res) => {

    const { id } = req.params;

    // Validate contact ID
    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid contact ID."
        });
    }

    const sql = "DELETE FROM contacts WHERE id = ?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error("Contact deletion error:", err);

            return res.status(500).json({
                message: "Unable to delete contact message."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Contact message not found."
            });
        }

        return res.status(200).json({
            message: "Contact message deleted successfully!",
            contactId: id
        });

    });

});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
