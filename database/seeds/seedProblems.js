import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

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
    console.log("⏳ Connecting to MongoDB Atlas...");
    await Problem.base.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log(`📦 Loaded ${problemsData.length} problems from problems.json`);
    console.log("🔄 Executing idempotent bulk upsert by problem key...");

    const operations = problemsData.map(p => ({
      updateOne: {
        filter: { key: p.key },
        update: { $set: p },
        upsert: true
      }
    }));

    const result = await Problem.bulkWrite(operations);
    console.log(`✅ Bulk write complete: matched ${result.matchedCount}, modified ${result.modifiedCount}, upserted ${result.upsertedCount}`);

    const totalCount = await Problem.countDocuments();
    console.log(`📊 Verified total documents in MongoDB 'problems' collection: ${totalCount}`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Seeder execution failed:", err);
    process.exit(1);
  }
}

seed();
