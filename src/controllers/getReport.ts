import { Request, Response } from "express";
import Report from "../models/Report.js";

export const getReports = async (req: Request, res: Response) => {
  try {
    const { city, status, animalType, vaccinationStatus, page = "1", limit = "20" } = req.query;

    // only add a filter if the user actually sent it
    const filter: Record<string, string> = {};
    if (typeof city === "string") filter.city = city;
    if (typeof status === "string") filter.status = status;
    if (typeof animalType === "string") filter.animalType = animalType;
    if (typeof vaccinationStatus === "string") filter.vaccinationStatus = vaccinationStatus;

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .sort({ createdAt: -1 }) // newest first
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Report.countDocuments(filter),
    ]);

    res.status(200).json({
      reports,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.log("Error in getReports controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};