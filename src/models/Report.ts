import mongoose, { Document } from "mongoose";
import { createHybridModel } from "../lib/inMemoryStore.js";

export interface IReport extends Document {
  city: "BHUBANESWAR" | "CUTTACK";
  localAddress: string;
  landmark?: string;
  location?: { type: "Point"; coordinates: number[] }; // [lng, lat]
  animalType: "DOG" | "CAT" | "COW" | "OTHER";
  animalCount: number;
  vaccinationStatus: "UNVACCINATED" | "VACCINATED" | "UNKNOWN";
  description: string;
  image: string;
  status: "REPORTED" | "ASSIGNED" | "RESOLVED" | "REJECTED";
  assignedTo?: string;
  resolvedAt?: Date;
  source: "WEB" | "TWITTER";
  tweetId?: string;
  reporterHandle?: string;
  reporterContact?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new mongoose.Schema<IReport>(
  {
    city: { type: String, enum: ["BHUBANESWAR", "CUTTACK"], required: true },
    localAddress: { type: String, required: true },
    landmark: { type: String },

    location: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number], default: undefined },
    },

    animalType: { type: String, enum: ["DOG", "CAT", "COW", "OTHER"], required: true },
    animalCount: { type: Number, default: 1, min: 1 },
    vaccinationStatus: {
      type: String,
      enum: ["UNVACCINATED", "VACCINATED", "UNKNOWN"],
      default: "UNKNOWN",
    },
    description: { type: String, required: true, trim: true },
    image: { type: String, default: "" },

    status: {
      type: String,
      enum: ["REPORTED", "ASSIGNED", "RESOLVED", "REJECTED"],
      default: "REPORTED",
    },
    assignedTo: { type: String },
    resolvedAt: { type: Date },

    source: { type: String, enum: ["WEB", "TWITTER"], default: "WEB" },
    tweetId: { type: String },
    reporterHandle: { type: String },
    reporterContact: { type: String },
  },
  { timestamps: true }
);

reportSchema.index({ location: "2dsphere" });
reportSchema.index(
  { tweetId: 1 },
  { unique: true, partialFilterExpression: { tweetId: { $type: "string" } } }
);
reportSchema.index({ city: 1, status: 1 });

const MongooseReport =
  (mongoose.models.Report as mongoose.Model<IReport>) ||
  mongoose.model<IReport>("Report", reportSchema);

const Report = createHybridModel<IReport>(
  MongooseReport,
  {
    animalCount: 1,
    vaccinationStatus: "UNKNOWN",
    image: "",
    status: "REPORTED",
    source: "WEB",
  },
  [
    {
      _id: "675000000000000000000041" as any,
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
      createdAt: new Date(Date.now() - 3600 * 1000 * 2),
    },
    {
      _id: "675000000000000000000042" as any,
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
      createdAt: new Date(Date.now() - 3600 * 1000 * 6),
    },
    {
      _id: "675000000000000000000043" as any,
      city: "BHUBANESWAR",
      localAddress: "Patia InfoCity Square, KIIT Road",
      landmark: "Gate 2 Bus Bay",
      location: { type: "Point", coordinates: [85.8245, 20.3533] },
      animalType: "DOG",
      animalCount: 4,
      vaccinationStatus: "VACCINATED",
      description:
        "Ear-notched community dogs completed ABC sterilization and booster vaccination verification at the Patia mobile camp.",
      image: "/src/assets/images/vet_vaccination_camp_1796445191727.jpg",
      status: "RESOLVED",
      resolvedAt: new Date(Date.now() - 3600 * 1000 * 4),
      source: "WEB",
      reporterContact: "+91 99370-81124",
      createdAt: new Date(Date.now() - 3600 * 1000 * 24),
    },
    {
      _id: "675000000000000000000044" as any,
      city: "CUTTACK",
      localAddress: "Buxi Bazaar, Near Chandi Mandir Chhak",
      landmark: "Beside Clock Tower Lane",
      location: { type: "Point", coordinates: [85.8793, 20.4686] },
      animalType: "CAT",
      animalCount: 2,
      vaccinationStatus: "UNVACCINATED",
      description:
        "Two orphaned kittens rescued from storm drain behind textile shop; dehydration care and foster handoff requested.",
      image: "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
      status: "REPORTED",
      source: "TWITTER",
      reporterHandle: "@cuttack_citizens",
      reporterContact: "+91 70081-91230",
      createdAt: new Date(Date.now() - 3600 * 1000 * 12),
    },
  ]
);

export default Report;