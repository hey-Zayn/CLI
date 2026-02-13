const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Security & Middleware
app.use(helmet()); // Secure HTTP headers
app.use(morgan("dev")); // Request logging
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : "*",
    credentials: true
}));
app.use(express.json()); // Body parser for JSON
app.use(express.urlencoded({ extended: true })); // Body parser for URL-encoded

// 2. Routes
app.get("/", (req, res) => {
    res.json({ message: "Welcome to the API" });
});

app.get("/health", (req, res) => {
    res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

app.get("/api", (req, res) => {
    res.json({ message: "API endpoint" });
});

// 3. 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ error: "Route not found" });
});

// 4. Centralized Error Handler
app.use((err, req, res, next) => {
    console.error(`[Error] ${err.stack}`);
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        error: {
            message: err.message || "Internal Server Error",
            status: statusCode
        }
    });
});

// 5. Start Server
const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

// 6. Graceful Shutdown
const shutdown = () => {
    console.log("Shutting down gracefully...");
    server.close(() => {
        console.log("Server closed.");
        process.exit(0);
    });

    // Forced shutdown if it takes too long
    setTimeout(() => {
        console.error("Forced shutdown after timeout.");
        process.exit(1);
    }, 10000);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
