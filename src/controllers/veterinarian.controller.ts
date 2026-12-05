import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import PendingUser from "../models/PendingUser.js";
import Veterinarian from "../models/Veterinarian.js";
import PendingVeterinarian from "../models/PendingVeterinarian.js";
import cloudinary from "../lib/cloudinary.js";

export const signupVeterinarian = async (req: Request, res: Response) => {
  const { fullName, password, adharPic, degreeProof } = req.body;
  const email = req.body.email?.trim().toLowerCase();

  try {
    if (!fullName || !email || !password || !adharPic || !degreeProof) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // email must not be used anywhere: volunteers or veterinarians, pending or approved
    const [pendingUser, existingUser, pendingVet, existingVet] = await Promise.all([
      PendingUser.findOne({ email }),
      User.findOne({ email }),
      PendingVeterinarian.findOne({ email }),
      Veterinarian.findOne({ email }),
    ]);
    if (pendingUser || existingUser || pendingVet || existingVet) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // upload both documents (not publicly accessible)
    const [adharUpload, degreeUpload] = await Promise.all([
      cloudinary.uploader.upload(adharPic, { type: "authenticated" }),
      cloudinary.uploader.upload(degreeProof, { type: "authenticated" }),
    ]);

    const hashedPassword = await bcrypt.hash(password, 10);

    const savedPendingVet = await new PendingVeterinarian({
      fullName,
      email,
      password: hashedPassword,
      adharPic: adharUpload.secure_url,
      degreeProof: degreeUpload.secure_url,
    }).save();

    // no token here, a pending veterinarian is not logged in
    res.status(201).json({
      _id: savedPendingVet._id,
      fullName: savedPendingVet.fullName,
      email: savedPendingVet.email,
      adharPic: savedPendingVet.adharPic,
      degreeProof: savedPendingVet.degreeProof,
      createdAt: savedPendingVet.createdAt,
      message: "Signup submitted, awaiting admin approval",
    });

    // todo: send a notification email to admin
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.log("Error in signupVeterinarian controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ---------- admin only (protected in admin.route.ts) ----------

export const getPendingVeterinarians = async (_req: Request, res: Response) => {
  try {
    const pendingVets = await PendingVeterinarian.find()
      .select("-password") // never send the password hash
      .sort({ createdAt: -1 });

    res.status(200).json(pendingVets);
  } catch (error) {
    console.log("Error in getPendingVeterinarians controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const approveVeterinarian = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid veterinarian id" });
    }

    const pendingVet = await PendingVeterinarian.findById(id);
    if (!pendingVet) {
      return res.status(404).json({ message: "Pending veterinarian not found" });
    }

    // safety: don't create a duplicate if this email is already a real account
    const [existingVet, existingUser] = await Promise.all([
      Veterinarian.findOne({ email: pendingVet.email }),
      User.findOne({ email: pendingVet.email }),
    ]);
    if (existingVet || existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // password is already hashed at signup, so copy it as it is
    const newVet = await new Veterinarian({
      fullName: pendingVet.fullName,
      email: pendingVet.email,
      password: pendingVet.password,
      adharPic: pendingVet.adharPic,
      degreeProof: pendingVet.degreeProof,
    }).save();

    // delete from pending only after the veterinarian is saved successfully
    await PendingVeterinarian.findByIdAndDelete(id);

    res.status(200).json({
      message: "Veterinarian approved",
      veterinarian: {
        _id: newVet._id,
        fullName: newVet.fullName,
        email: newVet.email,
      },
    });

    // todo: send an "approved" email to the veterinarian
  } catch (error) {
    console.log("Error in approveVeterinarian controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const rejectVeterinarian = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid veterinarian id" });
    }

    const pendingVet = await PendingVeterinarian.findByIdAndDelete(id);
    if (!pendingVet) {
      return res.status(404).json({ message: "Pending veterinarian not found" });
    }

    res.status(200).json({ message: "Veterinarian rejected and removed" });

    // todo: send a "rejected" email to the veterinarian
  } catch (error) {
    console.log("Error in rejectVeterinarian controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getApprovedVeterinarians = async (_req: Request, res: Response) => {
  try {
    const vets = await Veterinarian.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json(vets);
  } catch (error) {
    console.log("Error in getApprovedVeterinarians controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};