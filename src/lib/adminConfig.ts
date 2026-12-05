export const HARDCODED_ADMIN = {
  _id: "675000000000000000000001",
  fullName: "Sewa Odisha Chief Administrator",
  email: "admin@straycare.org",
  password: "Admin@123",
  role: "ADMIN" as const,
  adharPic: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
  city: "BHUBANESWAR & CUTTACK",
  organization: "Sewa StrayCare Odisha Foundation",
  contactPhone: "+91 674-255-0192",
};

export function validateReportPayload(payload: {
  city?: string;
  localAddress?: string;
  animalType?: string;
  animalCount?: number | string;
  vaccinationStatus?: string;
  description?: string;
  latitude?: number | string;
  longitude?: number | string;
}): { valid: boolean; message?: string; normalizedCount?: number } {
  const {
    city,
    localAddress,
    animalType,
    animalCount,
    vaccinationStatus,
    description,
    latitude,
    longitude,
  } = payload;

  if (!city || !localAddress || !animalType || !description) {
    return { valid: false, message: "City, address, animal type and description are required" };
  }

  const validCities = ["BHUBANESWAR", "CUTTACK"];
  const validAnimals = ["DOG", "CAT", "COW", "OTHER"];
  const validVaccStatus = ["UNVACCINATED", "VACCINATED", "UNKNOWN"];

  if (!validCities.includes(city)) {
    return { valid: false, message: "Invalid city" };
  }
  if (!validAnimals.includes(animalType)) {
    return { valid: false, message: "Invalid animal type" };
  }
  if (vaccinationStatus && !validVaccStatus.includes(vaccinationStatus)) {
    return { valid: false, message: "Invalid vaccination status" };
  }

  const count = animalCount !== undefined && animalCount !== "" ? Number(animalCount) : 1;
  if (!Number.isInteger(count) || count < 1) {
    return { valid: false, message: "Animal count must be 1 or more" };
  }

  if (
    (latitude !== undefined && latitude !== "") ||
    (longitude !== undefined && longitude !== "")
  ) {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return { valid: false, message: "Invalid location coordinates" };
    }
  }

  return { valid: true, normalizedCount: count };
}
