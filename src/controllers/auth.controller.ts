import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import PendingUser from "../models/PendingUser.js";
import Veterinarian from "../models/Veterinarian.js";
import PendingVeterinarian from "../models/PendingVeterinarian.js";
import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/util.js";
import { HARDCODED_ADMIN } from "../lib/adminConfig.js";
import { ensureHardcodedAdmin } from "../lib/db.js";

export const registerAdmin = async (req: Request, res: Response) => {
  try {
    const customFullName = req.body?.fullName?.trim();
    const customEmail = req.body?.email?.trim()?.toLowerCase();
    const customPassword = req.body?.password;
    const customAdharPic = req.body?.adharPic;

    // If custom admin details are provided in the request body, create or update that custom Admin user
    if (customFullName && customEmail && customPassword) {
      if (customPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "Admin password must be at least 6 characters" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customEmail)) {
        return res.status(400).json({ message: "Invalid admin email format" });
      }

      const hashedPassword = await bcrypt.hash(customPassword, 10);
      let uploadedKycUrl = customAdharPic || HARDCODED_ADMIN.adharPic;
      if (customAdharPic) {
        const uploadRes = await cloudinary.uploader.upload(customAdharPic, {
          type: "authenticated",
        });
        uploadedKycUrl = uploadRes.secure_url;
      }

      let adminDoc = await User.findOne({ email: customEmail });
      if (adminDoc) {
        adminDoc.fullName = customFullName;
        adminDoc.password = hashedPassword;
        adminDoc.adharPic = uploadedKycUrl;
        adminDoc.role = "ADMIN";
        await adminDoc.save();
      } else {
        adminDoc = await new User({
          fullName: customFullName,
          email: customEmail,
          password: hashedPassword,
          adharPic: uploadedKycUrl,
          role: "ADMIN",
        }).save();
      }

      generateToken(adminDoc._id.toString(), res);

      return res.status(201).json({
        _id: adminDoc._id,
        fullName: adminDoc.fullName,
        email: adminDoc.email,
        role: adminDoc.role,
        adharPic: adminDoc.adharPic,
        organization: HARDCODED_ADMIN.organization,
        city: HARDCODED_ADMIN.city,
        message: `Admin account "${adminDoc.fullName}" (${adminDoc.email}) created and signed in`,
      });
    }

    // Default fallback: register & authenticate the hardcoded backend admin
    const adminUser = await ensureHardcodedAdmin();
    if (!adminUser) {
      return res.status(500).json({ message: "Failed to register hardcoded admin" });
    }

    generateToken(adminUser._id.toString(), res);

    res.status(201).json({
      _id: adminUser._id,
      fullName: adminUser.fullName,
      email: adminUser.email,
      role: adminUser.role,
      adharPic: adminUser.adharPic,
      organization: HARDCODED_ADMIN.organization,
      city: HARDCODED_ADMIN.city,
      contactPhone: HARDCODED_ADMIN.contactPhone,
      message: "Hardcoded Admin registered and authenticated successfully",
    });
  } catch (error) {
    console.log("Error in registerAdmin controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAdmins = async (_req: Request, res: Response) => {
  try {
    const admins = await User.find({ role: "ADMIN" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.status(200).json(admins);
  } catch (error) {
    console.log("Error in getAdmins controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const signup = async (req: Request, res: Response) => {
  const { fullName, password, adharPic } = req.body;
  const email = req.body.email?.trim().toLowerCase();

  try {
    if (!fullName || !email || !password || !adharPic) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const [pendingUser, existingUser, pendingVet, existingVet] = await Promise.all([
      PendingUser.findOne({ email }),
      User.findOne({ email }),
      PendingVeterinarian.findOne({ email }),
      Veterinarian.findOne({ email }),
    ]);
    if (pendingUser || existingUser || pendingVet || existingVet) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const uploadResponse = await cloudinary.uploader.upload(adharPic, {
      type: "authenticated",
    });

    const hashedPassword = await bcrypt.hash(password, 10);

    const savedPendingUser = await new PendingUser({
      fullName,
      email,
      password: hashedPassword,
      adharPic: uploadResponse.secure_url,
    }).save();

    res.status(201).json({
      _id: savedPendingUser._id,
      fullName: savedPendingUser.fullName,
      email: savedPendingUser.email,
      adharPic: savedPendingUser.adharPic,
      createdAt: savedPendingUser.createdAt,
      message: "Signup submitted, awaiting admin approval",
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.log("Error in signup controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  const { password } = req.body;
  const email = req.body.email?.trim().toLowerCase();

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    if (
      email === HARDCODED_ADMIN.email.toLowerCase() &&
      password === HARDCODED_ADMIN.password
    ) {
      const adminDoc = await ensureHardcodedAdmin();
      if (adminDoc) {
        generateToken(adminDoc._id.toString(), res);
        return res.status(200).json({
          _id: adminDoc._id,
          fullName: adminDoc.fullName,
          email: adminDoc.email,
          role: adminDoc.role,
        });
      }
    }

    const user = await User.findOne({ email });

    if (user) {
      const isPasswordCorrect = await bcrypt.compare(password, user.password);
      if (!isPasswordCorrect) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      generateToken(user._id.toString(), res);

      return res.status(200).json({
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      });
    }

    const vet = await Veterinarian.findOne({ email });
    if (vet) {
      const isVetPasswordCorrect = await bcrypt.compare(password, vet.password);
      if (!isVetPasswordCorrect) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      generateToken(vet._id.toString(), res);

      return res.status(200).json({
        _id: vet._id,
        fullName: vet.fullName,
        email: vet.email,
        role: "VETERINARIAN",
      });
    }

    const [pendingUser, pendingVet] = await Promise.all([
      PendingUser.findOne({ email }),
      PendingVeterinarian.findOne({ email }),
    ]);

    const pendingRecord = pendingUser || pendingVet;
    if (pendingRecord) {
      const isPendingPasswordCorrect = await bcrypt.compare(password, pendingRecord.password);
      if (isPendingPasswordCorrect) {
        return res.status(403).json({
          message:
            "Your account is awaiting admin approval in the Administrative Verification Console below.",
        });
      }
    }

    return res.status(400).json({ message: "Invalid credentials" });
  } catch (error) {
    console.log("Error in login controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = (_req: Request, res: Response) => {
  res.cookie("jwt", "", { maxAge: 0 });
  res.status(200).json({ message: "Logged out successfully" });
};

export const checkAuth = async (req: Request, res: Response) => {
  try {
    const token = req.cookies?.jwt;
    if (!token) {
      return res.status(200).json(null);
    }
    const jwt = await import("jsonwebtoken");
    const { getJwtSecret } = await import("../lib/util.js");
    const decoded = jwt.default.verify(token, getJwtSecret()) as { userId: string };

    let user: any = await User.findById(decoded.userId).select("-password");
    if (!user) {
      const vet: any = await Veterinarian.findById(decoded.userId).select("-password");
      if (vet) {
        user = { ...vet, role: "VETERINARIAN" };
      }
    }
    return res.status(200).json(user || null);
  } catch {
    return res.status(200).json(null);
  }
};