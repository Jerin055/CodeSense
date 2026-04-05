import "./config/env.js";

import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import runCodeRoute from "./routes/runCode.js";

const app = express();

// ✅ CORS (this alone is enough)
app.use(cors({
  origin: "http://localhost:8080",
  methods: ["GET", "POST"],
  credentials: true
}));

app.use(express.json());

// DB
connectDB();

// Routes
app.use("/run-code", runCodeRoute);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});