import { Request, Response } from "express";
import mongoose from "mongoose";
import Ad from "../models/Ad.js";
import cloudinary from "../lib/cloudinary.js";

export const createAd = async (req: Request, res: Response) => {
  const { type, title, description, image, linkUrl, city, startDate, endDate } = req.body;

  try {
    // 1. required fields
    if (!type || !title) {
      return res.status(400).json({ message: "Type and title are required" });
    }

    // 2. check enum values
    if (!["SPONSOR", "ANNOUNCEMENT"].includes(type)) {
      return res.status(400).json({ message: "Invalid type" });
    }
    if (city && !["ALL", "BHUBANESWAR", "CUTTACK"].includes(city)) {
      return res.status(400).json({ message: "Invalid city" });
    }

    // 3. end date must be after start date
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    // 4. upload the image (optional)
    let imageUrl = "";
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    const newAd = await new Ad({
      type,
      title,
      description,
      image: imageUrl,
      linkUrl,
      city,
      startDate,
      endDate,
      createdBy: req.user!._id,
    }).save();

    res.status(201).json(newAd);
  } catch (error) {
    console.log("Error in createAd controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateAd = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, description, image, linkUrl, city, startDate, endDate } = req.body;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid ad id" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ message: "Ad not found" });
    }

    if (city && !["ALL", "BHUBANESWAR", "CUTTACK"].includes(city)) {
      return res.status(400).json({ message: "Invalid city" });
    }

    // only change the fields that were sent
    if (title !== undefined) ad.title = title;
    if (description !== undefined) ad.description = description;
    if (linkUrl !== undefined) ad.linkUrl = linkUrl;
    if (city !== undefined) ad.city = city;
    if (startDate !== undefined) ad.startDate = startDate;
    if (endDate !== undefined) ad.endDate = endDate;

    // upload only if a new image was sent
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      ad.image = uploadResponse.secure_url;
    }

    if (ad.endDate && ad.endDate <= ad.startDate) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    await ad.save();
    res.status(200).json(ad);
  } catch (error) {
    console.log("Error in updateAd controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const toggleAd = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid ad id" });
    }

    const ad = await Ad.findById(id);
    if (!ad) {
      return res.status(404).json({ message: "Ad not found" });
    }

    ad.isActive = !ad.isActive; // hide if shown, show if hidden
    await ad.save();

    res.status(200).json({ _id: ad._id, isActive: ad.isActive });
  } catch (error) {
    console.log("Error in toggleAd controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteAd = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid ad id" });
    }

    const ad = await Ad.findByIdAndDelete(id);
    if (!ad) {
      return res.status(404).json({ message: "Ad not found" });
    }

    res.status(200).json({ message: "Ad deleted" });
  } catch (error) {
    console.log("Error in deleteAd controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getActiveAds = async (req: Request, res: Response) => {
  try {
    const { city, type } = req.query;
    const now = new Date();

    // only ads that are switched on, already started, and not expired
    const filter: Record<string, any> = {
      isActive: true,
      startDate: { $lte: now },
      $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }],
    };

    // a city filter also includes the ads meant for everyone
    if (city === "BHUBANESWAR" || city === "CUTTACK") {
      filter.city = { $in: ["ALL", city] };
    }

    if (type === "SPONSOR" || type === "ANNOUNCEMENT") {
      filter.type = type;
    }

    const ads = await Ad.find(filter)
      .select("-createdBy") // the public doesn't need to know which admin posted it
      .sort({ createdAt: -1 }) // newest first
      .limit(20);

    res.status(200).json(ads);
  } catch (error) {
    console.log("Error in getActiveAds controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllAds = async (_req: Request, res: Response) => {
  try {
    const ads = await Ad.find().sort({ createdAt: -1 });
    res.status(200).json(ads);
  } catch (error) {
    console.log("Error in getAllAds controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};