import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";
import { createHybridModel } from "../lib/inMemoryStore.js";

export interface IPendingVeterinarian extends Document {
  fullName: string;
  email: string;
  password: string;
  adharPic: string;
  degreeProof: string;
  createdAt: Date;
  updatedAt: Date;
}

const pendingVeterinarianSchema = new mongoose.Schema<IPendingVeterinarian>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    adharPic: {
      type: String,
      default: "",
    },
    degreeProof: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const MongoosePendingVeterinarian =
  (mongoose.models.PendingVeterinarian as mongoose.Model<IPendingVeterinarian>) ||
  mongoose.model<IPendingVeterinarian>("PendingVeterinarian", pendingVeterinarianSchema);

const PendingVeterinarian = createHybridModel<IPendingVeterinarian>(
  MongoosePendingVeterinarian,
  { adharPic: "", degreeProof: "" },
  [
    {
      _id: "675000000000000000000031" as any,
      fullName: "Dr. Lopamudra Swain",
      email: "dr.lopamudra@vetcareodisha.in",
      password: bcrypt.hashSync("VetCare@123", 10),
      adharPic: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      degreeProof: "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
      createdAt: new Date(Date.now() - 3600 * 1000 * 8),
    },
  ]
);

export default PendingVeterinarian;