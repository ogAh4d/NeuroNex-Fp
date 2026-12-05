import React, { useState } from "react";
import { MapPin, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import {
  ApprovedVeterinarian,
  SAMPLE_IMAGE_HERO,
  SAMPLE_IMAGE_CAMP,
} from "../types";

interface ReportFormSectionProps {
  veterinarians: ApprovedVeterinarian[];
  onReportCreated: () => void;
}

const CITY_COORDINATES: Record<"BHUBANESWAR" | "CUTTACK", { lat: string; lng: string }> = {
  BHUBANESWAR: { lat: "20.2961", lng: "85.8245" },
  CUTTACK: { lat: "20.4625", lng: "85.8830" },
};

export const ReportFormSection: React.FC<ReportFormSectionProps> = ({
  veterinarians,
  onReportCreated,
}) => {
  const [city, setCity] = useState<"BHUBANESWAR" | "CUTTACK">("BHUBANESWAR");
  const [localAddress, setLocalAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [animalType, setAnimalType] = useState<"DOG" | "CAT" | "COW" | "OTHER">("DOG");
  const [animalCount, setAnimalCount] = useState("1");
  const [vaccinationStatus, setVaccinationStatus] = useState<
    "UNVACCINATED" | "VACCINATED" | "UNKNOWN"
  >("UNVACCINATED");
  const [description, setDescription] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [latitude, setLatitude] = useState(CITY_COORDINATES.BHUBANESWAR.lat);
  const [longitude, setLongitude] = useState(CITY_COORDINATES.BHUBANESWAR.lng);
  const [image, setImage] = useState<string>(SAMPLE_IMAGE_HERO);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCityChange = (nextCity: "BHUBANESWAR" | "CUTTACK") => {
    setCity(nextCity);
    setLatitude(CITY_COORDINATES[nextCity].lat);
    setLongitude(CITY_COORDINATES[nextCity].lng);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLatitude(CITY_COORDINATES[city].lat);
      setLongitude(CITY_COORDINATES[city].lng);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(4));
        setLongitude(pos.coords.longitude.toFixed(4));
      },
      () => {
        setLatitude(CITY_COORDINATES[city].lat);
        setLongitude(CITY_COORDINATES[city].lng);
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          localAddress: localAddress.trim(),
          landmark: landmark.trim(),
          animalType,
          animalCount: Number(animalCount),
          vaccinationStatus,
          description: description.trim(),
          reporterContact: reporterContact.trim(),
          latitude: latitude ? Number(latitude) : undefined,
          longitude: longitude ? Number(longitude) : undefined,
          image,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setStatusMessage({
          type: "error",
          text: data.message || "Could not submit incident report.",
        });
      } else {
        setStatusMessage({
          type: "success",
          text: `Incident Report #${String(data._id).slice(-6)} logged in ${data.city} for dispatch.`,
        });
        setLocalAddress("");
        setLandmark("");
        setDescription("");
        setReporterContact("");
        setAnimalCount("1");
        onReportCreated();
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network error while submitting incident report.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="report-stray" className="py-12 border-b border-stone-200">
      <div className="responsive-shell">
        <div className="dual-panel-grid items-start">
          {/* Left Column: Public Stray Incident Form (POST /api/reports) */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-medium text-amber-800 mb-1">
                Public Citizen Dispatch · Twin-City Coverage
              </p>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Report a Stray Animal Incident or Vaccination Need
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                No login required. Reports are routed immediately to verified volunteers and
                veterinary officers in Bhubaneswar and Cuttack.
              </p>
            </div>

            {statusMessage && (
              <div
                role="status"
                className={`mb-6 p-4 rounded-lg border text-sm flex items-start gap-3 ${
                  statusMessage.type === "success"
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                    : "bg-red-50/70 border-red-200 text-red-900"
                }`}
              >
                {statusMessage.type === "success" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="report-city"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Municipal Jurisdiction *
                  </label>
                  <select
                    id="report-city"
                    value={city}
                    onChange={(e) =>
                      handleCityChange(e.target.value as "BHUBANESWAR" | "CUTTACK")
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  >
                    <option value="BHUBANESWAR">Bhubaneswar (BMC)</option>
                    <option value="CUTTACK">Cuttack (CMC)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-animal-type"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Animal Classification *
                  </label>
                  <select
                    id="report-animal-type"
                    value={animalType}
                    onChange={(e) =>
                      setAnimalType(
                        e.target.value as "DOG" | "CAT" | "COW" | "OTHER"
                      )
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  >
                    <option value="DOG">Community Dog</option>
                    <option value="COW">Stray Cattle / Cow</option>
                    <option value="CAT">Community Cat</option>
                    <option value="OTHER">Other Urban Wildlife</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="report-count"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Animal Count *
                  </label>
                  <input
                    id="report-count"
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={animalCount}
                    onChange={(e) => setAnimalCount(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-vaccination"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Vaccination / Ear-Notch Status
                  </label>
                  <select
                    id="report-vaccination"
                    value={vaccinationStatus}
                    onChange={(e) =>
                      setVaccinationStatus(
                        e.target.value as "UNVACCINATED" | "VACCINATED" | "UNKNOWN"
                      )
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  >
                    <option value="UNVACCINATED">Unvaccinated (No Ear Notch)</option>
                    <option value="VACCINATED">Vaccinated (Ear Notched)</option>
                    <option value="UNKNOWN">Unknown</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="report-address"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Street / Locality Address *
                  </label>
                  <input
                    id="report-address"
                    type="text"
                    required
                    placeholder="e.g. Saheed Nagar Lane 4 or CDA Sector 6"
                    value={localAddress}
                    onChange={(e) => setLocalAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-landmark"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Nearby Landmark
                  </label>
                  <input
                    id="report-landmark"
                    type="text"
                    placeholder="e.g. Near OMFED Booth / Kali Temple"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="report-description"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Condition & Situation Description *
                </label>
                <textarea
                  id="report-description"
                  rows={3}
                  required
                  placeholder="Describe injury symptoms, behavior, collar color, or urgency so our field responder brings the right medical kit..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="report-contact"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Reporter Contact Phone
                  </label>
                  <input
                    id="report-contact"
                    type="text"
                    placeholder="+91 94370-XXXXX"
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-lat"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Latitude (GeoJSON)
                  </label>
                  <input
                    id="report-lat"
                    type="text"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-lng"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Longitude (GeoJSON)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="report-lng"
                      type="text"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-stone-50 border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      title="Detect GPS Coordinates"
                      aria-label="Detect GPS Coordinates"
                      className="px-3 py-2.5 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-lg text-slate-700 transition-colors shrink-0"
                    >
                      <MapPin className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Field Photo (Upload Base64 or Choose Field Preset)
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setImage(SAMPLE_IMAGE_HERO)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      image === SAMPLE_IMAGE_HERO
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    Use Street Rescue Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setImage(SAMPLE_IMAGE_CAMP)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      image === SAMPLE_IMAGE_CAMP
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    Use Vet Camp Photo
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-3 bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {submitting ? "Submitting Report..." : "Submit Stray Incident Report"}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Verified Veterinary Panel & Emergency Response Protocol */}
          <div className="space-y-6">
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="aspect-[16/10] bg-stone-100 relative overflow-hidden">
                <img
                  src={SAMPLE_IMAGE_CAMP}
                  alt="Odisha community veterinary vaccination and sterilization station"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span>OUAT &amp; Municipal Partner Network</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {veterinarians.length} Verified Veterinarians
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Verified Veterinary Surgeons On-Call
                </h3>
                <p className="text-sm text-slate-600 mt-1 mb-4">
                  Every veterinarian below has completed Aadhaar identity and B.V.Sc degree
                  verification by our Chief Administrator.
                </p>

                <div className="divide-y divide-stone-200 border-t border-stone-200">
                  {veterinarians.length === 0 ? (
                    <p className="py-4 text-xs text-slate-500">
                      No approved veterinarians listed yet.
                    </p>
                  ) : (
                    veterinarians.map((vet) => (
                      <div
                        key={vet._id}
                        className="py-3.5 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {vet.fullName}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            <span>{vet.email}</span>
                            <span aria-hidden="true"> · </span>
                            <span>Degree Proof Verified</span>
                          </p>
                        </div>
                        <span className="text-xs font-mono text-emerald-700 font-medium shrink-0">
                          Active Vet
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-slate-900 mb-3">
                Twin-City Dispatch Coverage Standards
              </h3>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 bg-stone-50 rounded-lg border border-stone-200/80">
                  <dt className="text-xs text-slate-500">Bhubaneswar Sectors</dt>
                  <dd className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                    67 BMC Wards
                  </dd>
                </div>
                <div className="p-3.5 bg-stone-50 rounded-lg border border-stone-200/80">
                  <dt className="text-xs text-slate-500">Cuttack Sectors</dt>
                  <dd className="text-base font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                    59 CMC Wards
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
