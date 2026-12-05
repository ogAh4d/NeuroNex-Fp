import express from "express";
import {
  signup,
  login,
  logout,
  checkAuth,
  registerAdmin,
  getAdmins,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/register-admin", registerAdmin);
router.get("/admins", getAdmins);
router.post("/login", login);
router.post("/logout", logout);
router.get("/check", checkAuth);

export default router;