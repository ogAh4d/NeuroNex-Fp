import express from "express";
import { getActiveAds } from "../controllers/ad.controller.js";

const router = express.Router();

router.get("/", getActiveAds); // public, no login needed

export default router;