import { Request, Response } from "express";
import { sendMessage } from "../lib/telegram.js";

export interface TelegramLogEntry {
  id: string;
  chatId: number;
  incomingText: string;
  botReply: string;
  timestamp: string;
}

const telegramWebhookLogs: TelegramLogEntry[] = [
  {
    id: "tg-seed-1",
    chatId: 918273645,
    incomingText: "/status BHUBANESWAR Saheed Nagar",
    botReply: "You sent: /status BHUBANESWAR Saheed Nagar",
    timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
];

export const getTelegramWebhookSecret = () =>
  process.env.TELEGRAM_WEBHOOK_SECRET || "sewa-telegram-webhook-secret-2026";

export const handleTelegramWebhook = async (req: Request, res: Response) => {
  const secret = req.header("X-Telegram-Bot-Api-Secret-Token");
  const expectedSecret = getTelegramWebhookSecret();

  if (secret !== expectedSecret) {
    return res.status(403).json({ message: "Invalid Telegram webhook secret token" });
  }

  const message = req.body?.message;
  if (!message?.text) {
    return res.status(200).json({ ok: true, note: "No text message in payload" });
  }

  const chatId = Number(message.chat?.id || 1001);
  const replyText = `You sent: ${message.text}`;

  telegramWebhookLogs.unshift({
    id: `tg-${Date.now()}`,
    chatId,
    incomingText: message.text,
    botReply: replyText,
    timestamp: new Date().toISOString(),
  });

  if (telegramWebhookLogs.length > 25) {
    telegramWebhookLogs.pop();
  }

  await sendMessage(chatId, replyText);

  return res.status(200).json({
    ok: true,
    reply: replyText,
    log: telegramWebhookLogs[0],
  });
};

export const getTelegramLogs = (_req: Request, res: Response) => {
  res.status(200).json({
    expectedHeader: "X-Telegram-Bot-Api-Secret-Token",
    defaultSecret: getTelegramWebhookSecret(),
    logs: telegramWebhookLogs,
  });
};