import express from "express";
import { createReport, getReports } from "../controllers/report.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", createReport);            // public
router.get("/", protectRoute, getReports); // volunteer + admin

export default router;