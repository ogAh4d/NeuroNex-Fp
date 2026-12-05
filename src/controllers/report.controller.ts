import { Request, Response } from "express";
import Report from "../models/Report.js";
import cloudinary from "../lib/cloudinary.js";

export const createReport = async (req: Request, res: Response) => {
  const {
    city,
    localAddress,
    landmark,
    animalType,
    animalCount,
    vaccinationStatus,
    description,
    image, // base64 string, one image for now
    latitude,
    longitude,
    reporterContact,
  } = req.body;

  try {
    // 1. required fields
    if (!city || !localAddress || !animalType || !description) {
      return res.status(400).json({ message: "City, address, animal type and description are required" });
    }

    // 2. check enum values
    const validCities = ["BHUBANESWAR", "CUTTACK"];
    const validAnimals = ["DOG", "CAT", "COW", "OTHER"];
    const validVaccStatus = ["UNVACCINATED", "VACCINATED", "UNKNOWN"];

    if (!validCities.includes(city)) {
      return res.status(400).json({ message: "Invalid city" });
    }
    if (!validAnimals.includes(animalType)) {
      return res.status(400).json({ message: "Invalid animal type" });
    }
    if (vaccinationStatus && !validVaccStatus.includes(vaccinationStatus)) {
      return res.status(400).json({ message: "Invalid vaccination status" });
    }

    // 3. animal count must be a whole number >= 1
    const count = animalCount ? Number(animalCount) : 1;
    if (!Number.isInteger(count) || count < 1) {
      return res.status(400).json({ message: "Animal count must be 1 or more" });
    }

    // 4. upload the image (optional for now)
    let imageUrl = "";
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    // 5. build the report
    const newReport = new Report({
      city,
      localAddress,
      landmark,
      animalType,
      animalCount: count,
      vaccinationStatus,
      description,
      image: imageUrl,
      reporterContact,
      source: "WEB",
    });

    // 6. add the map location only if we got both numbers
    if (latitude && longitude) {
      const lat = Number(latitude);
      const lng = Number(longitude);

      if (isNaN(lat) || isNaN(lng)) {
        return res.status(400).json({ message: "Invalid location coordinates" });
      }

      newReport.location = {
        type: "Point",
        coordinates: [lng, lat], // longitude first!
      };
    }

    const savedReport = await newReport.save();

    res.status(201).json({
      _id: savedReport._id,
      city: savedReport.city,
      localAddress: savedReport.localAddress,
      animalType: savedReport.animalType,
      animalCount: savedReport.animalCount,
      vaccinationStatus: savedReport.vaccinationStatus,
      status: savedReport.status,
      image: savedReport.image,
      createdAt: savedReport.createdAt,
    });

    // todo: notify the admin about the new report
  } catch (error) {
    console.log("Error in createReport controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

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