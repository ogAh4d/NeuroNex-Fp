import express from "express";
import { handleTelegramWebhook, getTelegramLogs } from "../controllers/telegram.controller.js";

const router = express.Router();

router.post("/webhook", handleTelegramWebhook); // protected by X-Telegram-Bot-Api-Secret-Token header
router.get("/logs", getTelegramLogs);           // inspect webhook activity in UI

export default router;