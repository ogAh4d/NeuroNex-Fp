import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";
import { createHybridModel } from "../lib/inMemoryStore.js";

export interface IPendingUser extends Document {
  fullName: string;
  email: string;
  password: string;
  adharPic: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const pendingUserSchema = new mongoose.Schema<IPendingUser>(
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
  },
  { timestamps: true }
);

const MongoosePendingUser =
  (mongoose.models.PendingUser as mongoose.Model<IPendingUser>) ||
  mongoose.model<IPendingUser>("PendingUser", pendingUserSchema);

const PendingUser = createHybridModel<IPendingUser>(
  MongoosePendingUser,
  { adharPic: "" },
  [
    {
      _id: "675000000000000000000011" as any,
      fullName: "Debasish Patnaik",
      email: "debasish.patnaik@odisharescue.in",
      password: bcrypt.hashSync("Rescue@123", 10),
      adharPic: "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
      createdAt: new Date(Date.now() - 3600 * 1000 * 5) as any,
    },
    {
      _id: "675000000000000000000012" as any,
      fullName: "Ananya Das",
      email: "ananya.das@cuttackcare.org",
      password: bcrypt.hashSync("Rescue@123", 10),
      adharPic: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      createdAt: new Date(Date.now() - 3600 * 1000 * 14) as any,
    },
  ]
);

export default PendingUser;