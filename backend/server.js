// 🔥 MUST BE FIRST
import "./config/env.js";

import express from "express";
import connectDB from "./db.js";
import runCodeRoute from "./routes/runCode.js";

const app = express();
// app.use(cors());
app.use(express.json());

// DB
connectDB();

// Routes
app.use("/run-code", runCodeRoute);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
