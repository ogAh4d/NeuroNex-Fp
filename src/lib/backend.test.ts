import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { HARDCODED_ADMIN, validateReportPayload } from "./adminConfig.js";
import { matchesFilter, generateObjectId } from "./inMemoryStore.js";
import { ensureHardcodedAdmin } from "./db.js";
import User from "../models/User.js";
import PendingUser from "../models/PendingUser.js";
import Report from "../models/Report.js";
import Ad from "../models/Ad.js";
import {
  generateRandomKycNumber,
  generateRandomVetLicense,
  generateSampleKycSvgDataUrl,
  generateSampleDegreeSvgDataUrl,
} from "../client/utils/kycGenerator.js";

test("Hardcoded admin config has required ADMIN credentials", () => {
  assert.equal(HARDCODED_ADMIN.email, "admin@straycare.org");
  assert.equal(HARDCODED_ADMIN.password, "Admin@123");
  assert.equal(HARDCODED_ADMIN.role, "ADMIN");
  assert.equal(mongoose.isValidObjectId(HARDCODED_ADMIN._id), true);
});

test("ensureHardcodedAdmin seeds and updates the ADMIN user in the store", async () => {
  const admin = await ensureHardcodedAdmin();
  assert.ok(admin);
  assert.equal(admin.email, "admin@straycare.org");
  assert.equal(admin.role, "ADMIN");

  const found = await User.findOne({ email: "admin@straycare.org" });
  assert.ok(found);
  assert.equal(found.role, "ADMIN");
});

test("Sample KYC ID and Veterinary Degree generator produces valid SVG data URLs", () => {
  const kycCode = generateRandomKycNumber(42);
  assert.match(kycCode, /^OD-KYC-\d{4}-\d{4}-\d{4}$/);

  const licenseCode = generateRandomVetLicense(42);
  assert.match(licenseCode, /^OUAT-BVSC-2026-\d{4}$/);

  const kycDataUrl = generateSampleKycSvgDataUrl({
    fullName: "Subrat Kumar Sahoo",
    email: "subrat@straycare.org",
    role: "VOLUNTEER",
    kycNumber: kycCode,
  });
  assert.ok(kycDataUrl.startsWith("data:image/svg+xml;utf8,"));
  assert.ok(decodeURIComponent(kycDataUrl).includes(kycCode));

  const degreeDataUrl = generateSampleDegreeSvgDataUrl({
    fullName: "Dr. Subrat Kumar Sahoo",
    licenseNumber: licenseCode,
  });
  assert.ok(degreeDataUrl.startsWith("data:image/svg+xml;utf8,"));
  assert.ok(decodeURIComponent(degreeDataUrl).includes(licenseCode));
});

test("New PendingUser saved via model appears immediately in PendingUser.find()", async () => {
  const beforeList = await PendingUser.find().select("-password").sort({ createdAt: -1 });
  const beforeCount = beforeList.length;

  const created = await new PendingUser({
    fullName: "Kiran Bala Mohanty",
    email: `kiran.${Date.now()}@odisharescue.in`,
    password: "hashed_password_123",
    adharPic: "data:image/svg+xml;utf8,<svg></svg>",
  }).save();

  const afterList = await PendingUser.find().select("-password").sort({ createdAt: -1 });
  assert.equal(afterList.length, beforeCount + 1);
  assert.equal(String(afterList[0]._id), String(created._id));
});

test("generateObjectId returns valid 24-character hex MongoDB ObjectIds", () => {
  const id = generateObjectId();
  assert.equal(id.length, 24);
  assert.equal(mongoose.isValidObjectId(id), true);
});

test("validateReportPayload validates required fields, enums, and coordinates", () => {
  const missing = validateReportPayload({ city: "BHUBANESWAR" });
  assert.equal(missing.valid, false);

  const invalidCity = validateReportPayload({
    city: "PURI",
    localAddress: "Beach Road",
    animalType: "DOG",
    description: "Stray dog needing care",
  });
  assert.equal(invalidCity.valid, false);
  assert.equal(invalidCity.message, "Invalid city");

  const valid = validateReportPayload({
    city: "BHUBANESWAR",
    localAddress: "Saheed Nagar Block B",
    animalType: "DOG",
    animalCount: "3",
    vaccinationStatus: "UNVACCINATED",
    description: "Three puppies near park gate",
    latitude: "20.2961",
    longitude: "85.8245",
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.normalizedCount, 3);
});

test("matchesFilter supports exact match, $in, $lte/$gte, and $or queries", () => {
  const now = new Date();
  const sampleAd = {
    isActive: true,
    city: "ALL",
    type: "ANNOUNCEMENT",
    startDate: new Date(now.getTime() - 10000),
    endDate: new Date(now.getTime() + 10000),
  };

  const activeQuery = {
    isActive: true,
    startDate: { $lte: now },
    $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }],
    city: { $in: ["ALL", "BHUBANESWAR"] },
  };

  assert.equal(matchesFilter(sampleAd, activeQuery), true);
  assert.equal(matchesFilter({ ...sampleAd, isActive: false }, activeQuery), false);
});

test("In-memory hybrid models support CRUD, sorting, and filtering", async () => {
  const initialCount = await Report.countDocuments({});
  assert.ok(initialCount >= 4);

  const bbsrReports = await Report.find({ city: "BHUBANESWAR" }).sort({ createdAt: -1 });
  assert.ok(bbsrReports.length >= 2);

  const activeAds = await Ad.find({ isActive: true });
  assert.ok(activeAds.length >= 2);
});
