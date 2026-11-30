
const mysql = require("mysql2");
require("dotenv").config();


// ==========================================
// DATABASE CONFIGURATION
// ==========================================

const db = mysql.createConnection({

    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME

});


// ==========================================
// DATABASE CONNECTION PROMISE
// ==========================================

db.ready = new Promise((resolve, reject) => {

    db.connect((err) => {

        if (err) {

            console.error("Database connection failed!");
            console.error(err.message);

            reject(err);
            return;

        }

        console.log("Connected to MySQL database successfully!");

        resolve();

    });

});


// ==========================================
// HANDLE DATABASE ERRORS
// ==========================================

db.on("error", (err) => {

    console.error("MySQL database error:", err.message);

    if (
        err.code === "PROTOCOL_CONNECTION_LOST" ||
        err.code === "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR"
    ) {

        console.error("Database connection was lost.");

        process.exit(1);

    }

});


// ==========================================
// EXPORT DATABASE CONNECTION
// ==========================================

module.exports = db;
