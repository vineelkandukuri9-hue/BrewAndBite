
const express = require("express");
const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// ==========================================
// GET: VIEW AVAILABLE MENU ITEMS (PUBLIC)
// ==========================================

router.get("/", (req, res) => {

    const sql = `
        SELECT * FROM menu
        WHERE is_available = TRUE
        ORDER BY id ASC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("Menu retrieval error:", err);

            return res.status(500).json({
                message: "Unable to retrieve menu items."
            });
        }

        return res.status(200).json(results);

    });

});


// ==========================================
// POST: ADD NEW MENU ITEM (ADMIN)
// ==========================================

router.post("/", authMiddleware, (req, res) => {

    const { name, description, price, category, image } = req.body;

    // Validate name
    if (
        typeof name !== "string" ||
        name.trim().length < 1 ||
        name.trim().length > 100
    ) {
        return res.status(400).json({
            message: "Menu name must contain 1 to 100 characters."
        });
    }

    // Validate description
    if (
        description !== undefined &&
        description !== null &&
        (
            typeof description !== "string" ||
            description.length > 5000
        )
    ) {
        return res.status(400).json({
            message: "Description must not exceed 5000 characters."
        });
    }

    // Validate price
    const numericPrice = Number(price);

    if (
        price === undefined ||
        price === null ||
        price === "" ||
        !Number.isFinite(numericPrice) ||
        numericPrice <= 0 ||
        !/^\d+(\.\d{1,2})?$/.test(String(price))
    ) {
        return res.status(400).json({
            message: "Price must be a positive number with up to 2 decimal places."
        });
    }

    // Validate category
    if (
        category !== undefined &&
        category !== null &&
        (
            typeof category !== "string" ||
            category.trim().length > 50
        )
    ) {
        return res.status(400).json({
            message: "Category must not exceed 50 characters."
        });
    }

    // Validate image
    if (
        image !== undefined &&
        image !== null &&
        (
            typeof image !== "string" ||
            image.trim().length > 255
        )
    ) {
        return res.status(400).json({
            message: "Image path must not exceed 255 characters."
        });
    }

    const sql = `
        INSERT INTO menu
        (name, description, price, category, image)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            name.trim(),
            description ? description.trim() : null,
            numericPrice,
            category ? category.trim() : null,
            image ? image.trim() : null
        ],
        (err, result) => {

            if (err) {
                console.error("Menu insertion error:", err);

                return res.status(500).json({
                    message: "Unable to add menu item."
                });
            }

            return res.status(201).json({
                message: "Menu item added successfully!",
                menuId: result.insertId
            });

        }
    );

});


// ==========================================
// PUT: UPDATE MENU ITEM (ADMIN)
// ==========================================

router.put("/:id", authMiddleware, (req, res) => {

    const { id } = req.params;

    const { name, description, price, category, image } = req.body;

    // Validate menu ID
    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid menu ID."
        });
    }

    // Validate name
    if (
        typeof name !== "string" ||
        name.trim().length < 1 ||
        name.trim().length > 100
    ) {
        return res.status(400).json({
            message: "Menu name must contain 1 to 100 characters."
        });
    }

    // Validate description
    if (
        description !== undefined &&
        description !== null &&
        (
            typeof description !== "string" ||
            description.length > 5000
        )
    ) {
        return res.status(400).json({
            message: "Description must not exceed 5000 characters."
        });
    }

    // Validate price
    const numericPrice = Number(price);

    if (
        price === undefined ||
        price === null ||
        price === "" ||
        !Number.isFinite(numericPrice) ||
        numericPrice <= 0 ||
        !/^\d+(\.\d{1,2})?$/.test(String(price))
    ) {
        return res.status(400).json({
            message: "Price must be a positive number with up to 2 decimal places."
        });
    }

    // Validate category
    if (
        category !== undefined &&
        category !== null &&
        (
            typeof category !== "string" ||
            category.trim().length > 50
        )
    ) {
        return res.status(400).json({
            message: "Category must not exceed 50 characters."
        });
    }

    // Validate image
    if (
        image !== undefined &&
        image !== null &&
        (
            typeof image !== "string" ||
            image.trim().length > 255
        )
    ) {
        return res.status(400).json({
            message: "Image path must not exceed 255 characters."
        });
    }

    // First check whether the menu item exists
    db.query(
        "SELECT id FROM menu WHERE id = ?",
        [id],
        (checkError, rows) => {

            if (checkError) {
                console.error("Menu lookup error:", checkError);

                return res.status(500).json({
                    message: "Unable to check menu item."
                });
            }

            if (rows.length === 0) {
                return res.status(404).json({
                    message: "Menu item not found."
                });
            }

            // Update the existing menu item
            const sql = `
                UPDATE menu
                SET name = ?,
                    description = ?,
                    price = ?,
                    category = ?,
                    image = ?
                WHERE id = ?
            `;

            db.query(
                sql,
                [
                    name.trim(),
                    description ? description.trim() : null,
                    numericPrice,
                    category ? category.trim() : null,
                    image ? image.trim() : null,
                    id
                ],
                (err) => {

                    if (err) {
                        console.error("Menu update error:", err);

                        return res.status(500).json({
                            message: "Unable to update menu item."
                        });
                    }

                    return res.status(200).json({
                        message: "Menu item updated successfully!",
                        menuId: id
                    });

                }
            );

        }
    );

});


// ==========================================
// PUT: DISABLE MENU ITEM (ADMIN)
// ==========================================

router.put("/:id/disable", authMiddleware, (req, res) => {

    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid menu ID."
        });
    }

    const sql = `
        UPDATE menu
        SET is_available = FALSE
        WHERE id = ? AND is_available = TRUE
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error("Menu disable error:", err);

            return res.status(500).json({
                message: "Unable to disable menu item."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Menu item not found or already disabled."
            });
        }

        return res.status(200).json({
            message: "Menu item disabled successfully!",
            menuId: id
        });

    });

});


// ==========================================
// PUT: ENABLE MENU ITEM (ADMIN)
// ==========================================

router.put("/:id/enable", authMiddleware, (req, res) => {

    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
        return res.status(400).json({
            message: "Invalid menu ID."
        });
    }

    const sql = `
        UPDATE menu
        SET is_available = TRUE
        WHERE id = ? AND is_available = FALSE
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error("Menu enable error:", err);

            return res.status(500).json({
                message: "Unable to enable menu item."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Menu item not found or already enabled."
            });
        }

        return res.status(200).json({
            message: "Menu item enabled successfully!",
            menuId: id
        });

    });

});


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
