import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";
import { createHybridModel } from "../lib/inMemoryStore.js";
import { HARDCODED_ADMIN } from "../lib/adminConfig.js";

export interface IUser extends Document {
  fullName: string;
  email: string;
  password: string;
  adharPic: string;
  role: "VOLUNTEER" | "ADMIN";
}

const userSchema = new mongoose.Schema<IUser>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 6 },
    adharPic: { type: String, default: "" },
    role: { type: String, enum: ["VOLUNTEER", "ADMIN"], default: "VOLUNTEER" },
  },
  { timestamps: true }
);

const MongooseUser =
  (mongoose.models.User as mongoose.Model<IUser>) ||
  mongoose.model<IUser>("User", userSchema);

const initialAdminPasswordHash = bcrypt.hashSync(HARDCODED_ADMIN.password, 10);
const initialVolunteerPasswordHash = bcrypt.hashSync("Volunteer@123", 10);

const User = createHybridModel<IUser>(
  MongooseUser,
  { adharPic: "", role: "VOLUNTEER" },
  [
    {
      _id: HARDCODED_ADMIN._id as any,
      fullName: HARDCODED_ADMIN.fullName,
      email: HARDCODED_ADMIN.email,
      password: initialAdminPasswordHash,
      adharPic: HARDCODED_ADMIN.adharPic,
      role: "ADMIN",
    },
    {
      _id: "675000000000000000000002" as any,
      fullName: "Subhashree Mohanty",
      email: "volunteer@straycare.org",
      password: initialVolunteerPasswordHash,
      adharPic: "VERIFIED_AADHAAR_OD_VOL_104",
      role: "VOLUNTEER",
    },
  ]
);

export default User;