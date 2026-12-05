import jwt from "jsonwebtoken";
import { Response } from "express";

export const getJwtSecret = () =>
  process.env.JWT_SECRET || "straycare-odisha-jwt-secret-key-2026";

export const generateToken = (userId: string, res: Response) => {
  const secret = getJwtSecret();
  const token = jwt.sign({ userId }, secret, { expiresIn: "7d" });

  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return token;
};