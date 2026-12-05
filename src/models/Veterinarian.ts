import mongoose, { Document } from "mongoose";
import bcrypt from "bcryptjs";
import { createHybridModel } from "../lib/inMemoryStore.js";

export interface IVeterinarian extends Document {
  fullName: string;
  email: string;
  password: string;
  adharPic: string;
  degreeProof: string;
  createdAt: Date;
  updatedAt: Date;
}

const veterinarianSchema = new mongoose.Schema<IVeterinarian>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 6 },
    adharPic: { type: String, default: "" },
    degreeProof: { type: String, default: "" },
  },
  { timestamps: true }
);

const MongooseVeterinarian =
  (mongoose.models.Veterinarian as mongoose.Model<IVeterinarian>) ||
  mongoose.model<IVeterinarian>("Veterinarian", veterinarianSchema);

const Veterinarian = createHybridModel<IVeterinarian>(
  MongooseVeterinarian,
  { adharPic: "", degreeProof: "" },
  [
    {
      _id: "675000000000000000000021" as any,
      fullName: "Dr. Satyajit Mishra (B.V.Sc & A.H., OUAT)",
      email: "dr.mishra@ouatvet.org",
      password: bcrypt.hashSync("VetCare@123", 10),
      adharPic: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      degreeProof: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      createdAt: new Date(Date.now() - 86400 * 1000 * 10),
    },
  ]
);

export default Veterinarian;