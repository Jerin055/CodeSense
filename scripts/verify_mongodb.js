// scripts/verify_mongodb.js
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../backend/.env") });
dotenv.config();

import Problem from "../backend/src/models/Problem.js";

async function verify() {
  console.log("Connecting to MongoDB Atlas for full verification...");
  await Problem.base.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });

  const totalCount = await Problem.countDocuments();
  console.log(`\n1. Total Document Count: ${totalCount}`);

  const allProblems = await Problem.find({}).lean();

  const keySet = new Set();
  const intentSet = new Set();
  const duplicateKeys = [];
  const duplicateIntents = [];
  const missingRequired = [];
  const categoryCounts = {};

  allProblems.forEach(p => {
    // Unique keys
    if (keySet.has(p.key)) duplicateKeys.push(p.key);
    keySet.add(p.key);

    // Unique intent labels
    if (intentSet.has(p.intentLabel)) duplicateIntents.push(p.intentLabel);
    intentSet.add(p.intentLabel);

    // Categories
    const cat = p.category || "Uncategorized";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

    // Required fields check: key, name, intentLabel, language, description, optimalSolution, evaluation
    if (!p.key || !p.name || !p.intentLabel || !p.language || !p.description || !p.optimalSolution?.code || !p.evaluation?.testcases?.length) {
      missingRequired.push(p.key || p.name);
    }
  });

  console.log(`2. Unique Problem Keys: ${keySet.size} (Duplicates: ${duplicateKeys.length})`);
  console.log(`3. Unique Intent Labels: ${intentSet.size} (Duplicates: ${duplicateIntents.length})`);
  console.log(`4. Missing Required Fields Count: ${missingRequired.length}`);
  if (missingRequired.length > 0) {
    console.log("   Problems with missing fields:", missingRequired);
  }

  console.log("\n5. Category Distribution in MongoDB:");
  console.table(Object.entries(categoryCounts).map(([Domain, Count]) => ({ Domain, Count })));

  process.exit(0);
}

verify().catch(e => {
  console.error("Verification failed:", e);
  process.exit(1);
});
