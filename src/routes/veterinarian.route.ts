import express from "express";
import {
  signupVeterinarian,
  getApprovedVeterinarians,
} from "../controllers/veterinarian.controller.js";

const router = express.Router();

router.post("/signup", signupVeterinarian); // public, goes to the pending list
router.get("/", getApprovedVeterinarians);  // public directory of verified veterinarians

export default router;