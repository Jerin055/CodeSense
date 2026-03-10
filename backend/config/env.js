import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// load backend/.env
dotenv.config({ path: path.join(__dirname, "../.env") });

if (!process.env.GROQ_API_KEY) {
  console.error("❌ GROQ_API_KEY NOT LOADED");
  process.exit(1);
}

console.log("✅ GROQ_API_KEY LOADED");
