import dotenv from "dotenv";
dotenv.config();
console.log("MONGO_URI =", process.env.MONGO_URI);

import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import Problem from "../models/Problem.js";

console.log("🚀 Seeder started");

// 1. Read JSON file manually
const filePath = path.join(process.cwd(), "seed", "problems.json");
const problemsData = JSON.parse(fs.readFileSync(filePath, "utf-8"));

async function seed() {
  try {
    console.log("⏳ Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);

    console.log("🗑 Clearing old problems...");
    await Problem.deleteMany();

    console.log("📥 Inserting problems...");
    await Problem.insertMany(problemsData);

    console.log("✅ Problems inserted into MongoDB");
    process.exit();
  } catch (err) {
    console.error("❌ Seeder error:", err);
    process.exit(1);
  }
}

seed();
