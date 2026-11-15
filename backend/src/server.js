import "./config/env.js";

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import runCodeRoute from "./api/routes/runCode.routes.js";

const app = express();

app.use(cors({
  origin: [
    "http://localhost:8080",
    "http://localhost:5173",
    "http://127.0.0.1:8080",
    "http://127.0.0.1:5173"
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));

// Connect to MongoDB
connectDB();

// Health Check Endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "codesense-backend",
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/run-code", runCodeRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 CodeSense Backend running on port ${PORT}`);
});

export default app;
