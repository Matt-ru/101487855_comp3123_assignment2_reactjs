require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const logger = require("./utils/logger");

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

// JSON middleware
app.use(express.json({ limit: "10kb" }));

// Morgan and Winston logging
morgan.token("safe-url", (req) => req.path);

app.use(
  morgan(":method :safe-url :status :response-time ms", {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  })
);

// Serve uploaded profile pictures
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    }
  })
);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "COMP3123 Assignment 2 API is running",
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/emp", employeeRoutes);

// Handle unsupported routes
app.use((req, res) => {
  res.status(404).json({
    status: false,
    message: "Route not found"
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      status: false,
      message: "Invalid JSON request body"
    });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      status: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Profile picture must not exceed 2 MB"
          : "Invalid file upload"
    });
  }

  if (err.status === 400) {
    return res.status(400).json({
      status: false,
      message: err.message
    });
  }

  if (err.status === 413) {
    return res.status(413).json({
      status: false,
      message: "Request body is too large"
    });
  }

  logger.error("Application error", {
    type: err.name,
    method: req.method,
    path: req.path
  });

  res.status(500).json({
    status: false,
    message: "Internal server error"
  });
});

// Server configuration
const PORT = process.env.PORT || 8081;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();