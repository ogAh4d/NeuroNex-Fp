import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { setMongoConnected } from "./inMemoryStore.js";
import { HARDCODED_ADMIN } from "./adminConfig.js";
import User from "../models/User.js";
import Report from "../models/Report.js";
import Ad from "../models/Ad.js";

dotenv.config();

export const ensureHardcodedAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ email: HARDCODED_ADMIN.email });
    const hashedPassword = await bcrypt.hash(HARDCODED_ADMIN.password, 10);

    if (!existingAdmin) {
      const adminDoc = await new User({
        fullName: HARDCODED_ADMIN.fullName,
        email: HARDCODED_ADMIN.email,
        password: hashedPassword,
        adharPic: HARDCODED_ADMIN.adharPic,
        role: "ADMIN",
      }).save();
      return adminDoc;
    }

    if (existingAdmin.role !== "ADMIN") {
      existingAdmin.role = "ADMIN";
      await existingAdmin.save();
    }
    return existingAdmin;
  } catch (err) {
    console.warn("Could not seed hardcoded admin:", err);
    return null;
  }
};

const seedInitialReportsAndAdsIfEmpty = async (adminId: any) => {
  try {
    const reportCount = await Report.countDocuments({});
    if (reportCount === 0) {
      await new Report({
        city: "BHUBANESWAR",
        localAddress: "Saheed Nagar, Block A, Near BMC Bhawani Mall",
        landmark: "Opposite OMFED Booth",
        location: { type: "Point", coordinates: [85.8436, 20.2906] },
        animalType: "DOG",
        animalCount: 3,
        vaccinationStatus: "UNVACCINATED",
        description:
          "Three community street dogs with one limping front paw requiring anti-rabies vaccination and wound dressing near the market lane.",
        image: "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
        status: "REPORTED",
        source: "WEB",
        reporterContact: "+91 94371-22810",
      }).save();

      await new Report({
        city: "CUTTACK",
        localAddress: "CDA Sector 6, Ring Road Junction",
        landmark: "Near Netaji Subhas Memorial Park",
        location: { type: "Point", coordinates: [85.8512, 20.4725] },
        animalType: "COW",
        animalCount: 2,
        vaccinationStatus: "UNKNOWN",
        description:
          "Two stray cattle resting along the median divider during evening traffic; require reflective collar tagging and veterinary checkup.",
        image: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
        status: "REPORTED",
        source: "WEB",
        reporterContact: "+91 98610-44519",
      }).save();
    }

    const adCount = await Ad.countDocuments({});
    if (adCount === 0 && adminId) {
      await new Ad({
        type: "ANNOUNCEMENT",
        title: "Free Anti-Rabies & ABC Sterilization Drive — Sunday 7:30 AM",
        description:
          "Joint BMC & OUAT Veterinary mobile surgical unit stationed at Saheed Nagar Kalyan Mandap and CDA Sector 9.",
        image: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
        linkUrl: "https://bmc.gov.in",
        city: "ALL",
        startDate: new Date(Date.now() - 86400 * 1000 * 2),
        endDate: new Date(Date.now() + 86400 * 1000 * 30),
        isActive: true,
        createdBy: adminId,
      }).save();

      await new Ad({
        type: "SPONSOR",
        title: "Kalinga Veterinary Diagnostics & Pet Pharmacy",
        description:
          "Sponsoring 250 reflective cattle collars and emergency trauma kits for Cuttack and Bhubaneswar highway patrol volunteers.",
        image: "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
        linkUrl: "https://odisha.gov.in",
        city: "BHUBANESWAR",
        startDate: new Date(Date.now() - 86400 * 1000 * 3),
        endDate: new Date(Date.now() + 86400 * 1000 * 60),
        isActive: true,
        createdBy: adminId,
      }).save();
    }
  } catch (err) {
    console.warn("Optional initial report/ad seed skipped:", err);
  }
};

const connectDB = async () => {
  mongoose.set("bufferCommands", false);
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;

  if (!uri) {
    setMongoConnected(false);
    await ensureHardcodedAdmin();
    console.log("No DATABASE_URL provided — running with pre-seeded in-memory database.");
    return;
  }

  try {
    const res = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    setMongoConnected(true);
    const adminDoc = await ensureHardcodedAdmin();
    await seedInitialReportsAndAdsIfEmpty(adminDoc?._id);
    console.log("MongoDB connected: " + res.connection.host);
  } catch (error) {
    setMongoConnected(false);
    await ensureHardcodedAdmin();
    console.warn("MongoDB unreachable — falling back to pre-seeded in-memory database.");
  }
};

export default connectDB;