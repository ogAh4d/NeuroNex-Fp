import mongoose, { Document } from "mongoose";
import { createHybridModel } from "../lib/inMemoryStore.js";
import { HARDCODED_ADMIN } from "../lib/adminConfig.js";

export interface IAd extends Document {
  type: "SPONSOR" | "ANNOUNCEMENT";
  title: string;
  description?: string;
  image: string;
  linkUrl?: string;
  city: "ALL" | "BHUBANESWAR" | "CUTTACK";
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const adSchema = new mongoose.Schema<IAd>(
  {
    type: { type: String, enum: ["SPONSOR", "ANNOUNCEMENT"], required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    image: { type: String, default: "" },
    linkUrl: { type: String, trim: true },

    city: {
      type: String,
      enum: ["ALL", "BHUBANESWAR", "CUTTACK"],
      default: "ALL",
    },

    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },

    isActive: { type: Boolean, default: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

adSchema.index({ isActive: 1, type: 1, endDate: 1 });

const MongooseAd =
  (mongoose.models.Ad as mongoose.Model<IAd>) ||
  mongoose.model<IAd>("Ad", adSchema);

const Ad = createHybridModel<IAd>(
  MongooseAd,
  {
    image: "",
    city: "ALL",
    startDate: new Date(),
    isActive: true,
  },
  [
    {
      _id: "675000000000000000000051" as any,
      type: "ANNOUNCEMENT",
      title: "Free Anti-Rabies & ABC Sterilization Drive — Sunday 7:30 AM",
      description:
        "Joint BMC & OUAT Veterinary mobile surgical unit stationed at Saheed Nagar Kalyan Mandap and CDA Sector 9.",
      image: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      linkUrl: "https://bmc.gov.in",
      city: "ALL",
      startDate: new Date(Date.now() - 86400 * 1000 * 3),
      endDate: new Date(Date.now() + 86400 * 1000 * 30),
      isActive: true,
      createdBy: HARDCODED_ADMIN._id as any,
      createdAt: new Date(Date.now() - 86400 * 1000 * 2),
    },
    {
      _id: "675000000000000000000052" as any,
      type: "SPONSOR",
      title: "Kalinga Veterinary Diagnostics & Pet Pharmacy",
      description:
        "Sponsoring 250 reflective cattle collars and emergency trauma kits for Cuttack and Bhubaneswar highway patrol volunteers.",
      image: "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
      linkUrl: "https://odisha.gov.in",
      city: "BHUBANESWAR",
      startDate: new Date(Date.now() - 86400 * 1000 * 5),
      endDate: new Date(Date.now() + 86400 * 1000 * 60),
      isActive: true,
      createdBy: HARDCODED_ADMIN._id as any,
      createdAt: new Date(Date.now() - 86400 * 1000 * 4),
    },
    {
      _id: "675000000000000000000053" as any,
      type: "ANNOUNCEMENT",
      title: "Monsoon Cattle Shelter & Reflective Tagging Alert — Cuttack Ring Road",
      description:
        "Volunteers requested at Mahanadi Barrage and Trisulia Bridge approach from 5:00 PM for evening reflective collar tagging.",
      image: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      linkUrl: "",
      city: "CUTTACK",
      startDate: new Date(Date.now() - 86400 * 1000 * 1),
      endDate: new Date(Date.now() + 86400 * 1000 * 14),
      isActive: true,
      createdBy: HARDCODED_ADMIN._id as any,
      createdAt: new Date(Date.now() - 86400 * 1000 * 1),
    },
  ]
);

export default Ad;