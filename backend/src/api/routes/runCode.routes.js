import express from "express";
import { handleRunCode } from "../controllers/runCode.controller.js";

const router = express.Router();

router.post("/", handleRunCode);

export default router;
