export interface AuthUser {
  _id: string;
  fullName: string;
  email: string;
  role: "VOLUNTEER" | "ADMIN" | "VETERINARIAN";
}

export interface PendingVolunteer {
  _id: string;
  fullName: string;
  email: string;
  adharPic: string;
  createdAt: string;
}

export interface PendingVeterinarianItem {
  _id: string;
  fullName: string;
  email: string;
  adharPic: string;
  degreeProof: string;
  createdAt: string;
}

export interface ApprovedVeterinarian {
  _id: string;
  fullName: string;
  email: string;
  adharPic: string;
  degreeProof: string;
  createdAt: string;
}

export interface StrayReport {
  _id: string;
  city: "BHUBANESWAR" | "CUTTACK";
  localAddress: string;
  landmark?: string;
  location?: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
  };
  animalType: "DOG" | "CAT" | "COW" | "OTHER";
  animalCount: number;
  vaccinationStatus: "UNVACCINATED" | "VACCINATED" | "UNKNOWN";
  description: string;
  image: string;
  status: "REPORTED" | "ASSIGNED" | "RESOLVED" | "REJECTED";
  resolvedAt?: string;
  source: "WEB" | "TWITTER";
  reporterHandle?: string;
  reporterContact?: string;
  createdAt: string;
}

export interface CampaignAd {
  _id: string;
  type: "SPONSOR" | "ANNOUNCEMENT";
  title: string;
  description?: string;
  image: string;
  linkUrl?: string;
  city: "ALL" | "BHUBANESWAR" | "CUTTACK";
  startDate: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
}

export interface TelegramLog {
  id: string;
  chatId: number;
  incomingText: string;
  botReply: string;
  timestamp: string;
}

export const SAMPLE_IMAGE_HERO =
  "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg";
export const SAMPLE_IMAGE_CAMP =
  "/src/assets/images/vet_vaccination_camp_1796445191727.jpg";
