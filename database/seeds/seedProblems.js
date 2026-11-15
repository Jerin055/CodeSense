import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env or root .env
dotenv.config({ path: path.resolve(__dirname, "../../backend/.env") });
dotenv.config();

import Problem from "../../backend/src/models/Problem.js";

console.log("🚀 CodeSense Database Seeder started");

const filePath = path.resolve(__dirname, "problems.json");
if (!fs.existsSync(filePath)) {
  console.error("❌ Error: problems.json not found at", filePath);
  process.exit(1);
}

const problemsData = JSON.parse(fs.readFileSync(filePath, "utf-8"));

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error("❌ Error: MONGO_URI is not set in backend/.env");
    process.exit(1);
  }

  try {
    console.log("⏳ Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);

    console.log("🗑️ Clearing existing problem records...");
    await Problem.deleteMany({});

    console.log(`📥 Inserting ${problemsData.length} problems...`);
    await Problem.insertMany(problemsData);

    console.log("✅ Successfully seeded database with curated problem sets.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeder execution failed:", err);
    process.exit(1);
  }
}

seed();
