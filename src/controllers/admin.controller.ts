import { Request, Response } from "express";
import mongoose from "mongoose";
import PendingUser from "../models/PendingUser.js";
import User from "../models/User.js";
import Report from "../models/Report.js";

export const getPendingUsers = async (_req: Request, res: Response) => {
  try {
    const pendingUsers = await PendingUser.find()
      .select("-password") // never send the password hash
      .sort({ createdAt: -1 });

    res.status(200).json(pendingUsers);
  } catch (error) {
    console.log("Error in getPendingUsers controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const approveUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const pendingUser = await PendingUser.findById(id);
    if (!pendingUser) {
      return res.status(404).json({ message: "Pending user not found" });
    }

    // safety: don't create a duplicate if this email is already a real user
    const existingUser = await User.findOne({ email: pendingUser.email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // password is already hashed at signup, so copy it as it is
    const newUser = await new User({
      fullName: pendingUser.fullName,
      email: pendingUser.email,
      password: pendingUser.password,
      adharPic: pendingUser.adharPic,
      // role is not set, so it uses the default (VOLUNTEER)
    }).save();

    // delete from pending only after the user is saved successfully
    await PendingUser.findByIdAndDelete(id);

    res.status(200).json({
      message: "User approved",
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
      },
    });

    // todo: send an "approved" email to the user
  } catch (error) {
    console.log("Error in approveUser controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const rejectUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const pendingUser = await PendingUser.findByIdAndDelete(id);
    if (!pendingUser) {
      return res.status(404).json({ message: "Pending user not found" });
    }

    res.status(200).json({ message: "User rejected and removed" });

    // todo: send a "rejected" email to the user
  } catch (error) {
    console.log("Error in rejectUser controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const resolveReport = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report id" });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    if (report.status === "RESOLVED") {
      return res.status(400).json({ message: "Report is already resolved" });
    }

    report.status = "RESOLVED";
    report.resolvedAt = new Date();
    await report.save();

    res.status(200).json({
      _id: report._id,
      status: report.status,
      resolvedAt: report.resolvedAt,
    });
  } catch (error) {
    console.log("Error in resolveReport controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteReport = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid report id" });
    }

    const report = await Report.findByIdAndDelete(id);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.status(200).json({ message: "Report deleted" });
  } catch (error) {
    console.log("Error in deleteReport controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};