import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Sparkles,
  RefreshCw,
  ArrowDownCircle,
  UserPlus,
} from "lucide-react";
import {
  AuthUser,
  PendingVolunteer,
  PendingVeterinarianItem,
} from "../types";
import {
  generateRandomKycNumber,
  generateRandomVetLicense,
  generateSampleKycSvgDataUrl,
  generateSampleDegreeSvgDataUrl,
  getNextSampleApplicant,
} from "../utils/kycGenerator";

interface JoinNetworkSectionProps {
  currentUser: AuthUser | null;
  onAuthSuccess: (user: AuthUser) => void;
  onVolunteerQueued: (newVol: PendingVolunteer) => void;
  onVeterinarianQueued: (newVet: PendingVeterinarianItem) => void;
  onAdminCreated: (admin: AuthUser) => void;
}

export const JoinNetworkSection: React.FC<JoinNetworkSectionProps> = ({
  currentUser,
  onAuthSuccess,
  onVolunteerQueued,
  onVeterinarianQueued,
  onAdminCreated,
}) => {
  // Default to VOLUNTEER registration so putting credentials in Responder Portal queues them for Admin Verification
  const [activeTab, setActiveTab] = useState<
    "VOLUNTEER" | "VETERINARIAN" | "CREATE_ADMIN" | "LOGIN"
  >("VOLUNTEER");

  // Shared Registration / Admin Creation state
  const [fullName, setFullName] = useState("Subrat Kumar Sahoo");
  const [regEmail, setRegEmail] = useState("subrat.sahoo@bhubaneswarrescue.in");
  const [regPassword, setRegPassword] = useState("Rescue@123");
  const [kycNumber, setKycNumber] = useState(() => generateRandomKycNumber(101));
  const [vetLicenseNumber, setVetLicenseNumber] = useState(() =>
    generateRandomVetLicense(202)
  );
  const [customUploadedKyc, setCustomUploadedKyc] = useState<string | null>(null);
  const [customUploadedDegree, setCustomUploadedDegree] = useState<string | null>(null);

  // Login state
  const [loginEmail, setLoginEmail] = useState("admin@straycare.org");
  const [loginPassword, setLoginPassword] = useState("Admin@123");

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    showJumpToVerify?: boolean;
    offerQueueFromLogin?: boolean;
  } | null>(null);

  const currentRoleForKyc: "VOLUNTEER" | "VETERINARIAN" | "ADMIN" =
    activeTab === "VETERINARIAN"
      ? "VETERINARIAN"
      : activeTab === "CREATE_ADMIN"
      ? "ADMIN"
      : "VOLUNTEER";

  const generatedKycDataUrl = useMemo(
    () =>
      generateSampleKycSvgDataUrl({
        fullName: fullName.trim() || "Odisha Responder",
        email: regEmail.trim() || "responder@straycare.org",
        role: currentRoleForKyc,
        kycNumber,
      }),
    [fullName, regEmail, currentRoleForKyc, kycNumber]
  );

  const generatedDegreeDataUrl = useMemo(
    () =>
      generateSampleDegreeSvgDataUrl({
        fullName: fullName.trim() || "Dr. Veterinary Surgeon",
        licenseNumber: vetLicenseNumber,
      }),
    [fullName, vetLicenseNumber]
  );

  const effectiveKycImage = customUploadedKyc || generatedKycDataUrl;
  const effectiveDegreeImage = customUploadedDegree || generatedDegreeDataUrl;

  const handleGenerateNewKycOnly = () => {
    setCustomUploadedKyc(null);
    setKycNumber(generateRandomKycNumber());
    if (activeTab === "VETERINARIAN") {
      setCustomUploadedDegree(null);
      setVetLicenseNumber(generateRandomVetLicense());
    }
  };

  const handleGenerateSampleApplicantAndKyc = (
    targetRole: "VOLUNTEER" | "VETERINARIAN" | "ADMIN"
  ) => {
    const sample = getNextSampleApplicant(targetRole);
    setFullName(sample.fullName);
    setRegEmail(sample.email);
    setRegPassword(targetRole === "ADMIN" ? "Admin@123" : "Rescue@123");
    setKycNumber(sample.kycNumber);
    setCustomUploadedKyc(null);
    if (targetRole === "VETERINARIAN" && sample.licenseNumber) {
      setVetLicenseNumber(sample.licenseNumber);
      setCustomUploadedDegree(null);
    }
    setFeedback(null);
  };

  const handleFileToBase64 = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setter(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVolunteerSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          adharPic: effectiveKycImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || "Volunteer signup failed." });
      } else {
        const queuedItem: PendingVolunteer = {
          _id: data._id,
          fullName: data.fullName || fullName.trim(),
          email: data.email || regEmail.trim().toLowerCase(),
          adharPic: data.adharPic || effectiveKycImage,
          createdAt: data.createdAt || new Date().toISOString(),
        };
        onVolunteerQueued(queuedItem);

        setFeedback({
          type: "success",
          text: `Volunteer "${queuedItem.fullName}" (${queuedItem.email}) with KYC ID ${kycNumber} is now in the Administrative Verification Queue below!`,
          showJumpToVerify: true,
        });

        // Prepare next sample applicant so consecutive signups don't collide on email
        const nextSample = getNextSampleApplicant("VOLUNTEER");
        setFullName(nextSample.fullName);
        setRegEmail(nextSample.email);
        setKycNumber(nextSample.kycNumber);
      }
    } catch {
      setFeedback({ type: "error", text: "Network error during volunteer signup." });
    } finally {
      setLoading(false);
    }
  };

  const handleVeterinarianSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    try {
      const res = await fetch("/api/veterinarians/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          adharPic: effectiveKycImage,
          degreeProof: effectiveDegreeImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Veterinarian signup failed.",
        });
      } else {
        const queuedVet: PendingVeterinarianItem = {
          _id: data._id,
          fullName: data.fullName || fullName.trim(),
          email: data.email || regEmail.trim().toLowerCase(),
          adharPic: data.adharPic || effectiveKycImage,
          degreeProof: data.degreeProof || effectiveDegreeImage,
          createdAt: data.createdAt || new Date().toISOString(),
        };
        onVeterinarianQueued(queuedVet);

        setFeedback({
          type: "success",
          text: `Veterinarian "${queuedVet.fullName}" (${queuedVet.email}) with KYC ${kycNumber} & License ${vetLicenseNumber} is now ready to verify in the Admin Console below!`,
          showJumpToVerify: true,
        });

        const nextSample = getNextSampleApplicant("VETERINARIAN");
        setFullName(nextSample.fullName);
        setRegEmail(nextSample.email);
        setKycNumber(nextSample.kycNumber);
        setVetLicenseNumber(nextSample.licenseNumber);
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error during veterinarian signup.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustomAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          adharPic: effectiveKycImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Could not create Admin account.",
        });
      } else {
        const createdAdmin: AuthUser = {
          _id: data._id,
          fullName: data.fullName,
          email: data.email,
          role: "ADMIN",
        };
        onAdminCreated(createdAdmin);
        setLoginEmail(data.email);
        setLoginPassword(regPassword);
        setFeedback({
          type: "success",
          text: `${data.message}. You now have full Chief Administrator access!`,
          showJumpToVerify: true,
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error creating Admin account.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.message || "Login failed.",
          offerQueueFromLogin: res.status === 400,
        });
      } else {
        setFeedback({
          type: "success",
          text: `Signed in as ${data.fullName} (${data.role}).`,
        });
        onAuthSuccess(data);
      }
    } catch {
      setFeedback({ type: "error", text: "Network error during sign in." });
    } finally {
      setLoading(false);
    }
  };

  const handleQueueLoginCredentialsAsVolunteer = async () => {
    const derivedName =
      loginEmail
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase()) || "New Odisha Volunteer";
    setFullName(derivedName);
    setRegEmail(loginEmail);
    setRegPassword(loginPassword.length >= 6 ? loginPassword : "Rescue@123");
    setActiveTab("VOLUNTEER");
    setFeedback(null);
  };

  const handleRegisterHardcodedAdmin = async () => {
    setFeedback(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok) {
        setLoginEmail("admin@straycare.org");
        setLoginPassword("Admin@123");
        setFeedback({
          type: "success",
          text: `${data.message}: ${data.email} (${data.role})`,
        });
        onAdminCreated({
          _id: data._id,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error calling /api/auth/register-admin.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="join-network" className="py-12 border-b border-stone-200 bg-white">
      <div className="responsive-shell">
        <div className="dual-panel-grid items-start">
          {/* Left Panel: Responder Registration, Admin Creator & Sign In */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 sm:p-8">
            <div className="flex flex-col gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-amber-800 mb-1">
                  Role-Based Access, KYC Generator &amp; Admin Creation
                </p>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Responder Portal &amp; Registration
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Register Volunteers and Veterinarians with generated Sample KYC IDs to verify them
                  immediately in the Admin Console below, or create a new Admin account.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Authentication and registration modes"
                className="responsive-tablist flex flex-wrap items-center gap-1.5 p-1.5 bg-stone-200/90 rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "VOLUNTEER"}
                  onClick={() => {
                    setActiveTab("VOLUNTEER");
                    setFeedback(null);
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === "VOLUNTEER"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  1. Volunteer Signup
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "VETERINARIAN"}
                  onClick={() => {
                    setActiveTab("VETERINARIAN");
                    setFeedback(null);
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === "VETERINARIAN"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  2. Veterinarian Signup
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "CREATE_ADMIN"}
                  onClick={() => {
                    setActiveTab("CREATE_ADMIN");
                    setFeedback(null);
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === "CREATE_ADMIN"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  3. Create Admin Account
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "LOGIN"}
                  onClick={() => {
                    setActiveTab("LOGIN");
                    setFeedback(null);
                  }}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === "LOGIN"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  4. Sign In
                </button>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                className={`mb-5 p-4 rounded-lg border text-sm flex flex-col gap-2.5 ${
                  feedback.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-red-900"
                }`}
              >
                <div className="flex items-start gap-3">
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </div>

                {feedback.showJumpToVerify && (
                  <div>
                    <a
                      href="#admin-console"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white rounded-md transition-colors"
                    >
                      <ArrowDownCircle className="w-3.5 h-3.5" />
                      <span>Jump to Administrative Verification Console Below ↓</span>
                    </a>
                  </div>
                )}

                {feedback.offerQueueFromLogin && (
                  <div>
                    <button
                      type="button"
                      onClick={handleQueueLoginCredentialsAsVolunteer}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-amber-700 hover:bg-amber-800 text-white rounded-md transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Register &amp; Queue "{loginEmail}" for Admin Verification →</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Shared Sample KYC & Applicant Generator Bar for VOLUNTEER, VETERINARIAN, and CREATE_ADMIN */}
            {activeTab !== "LOGIN" && (
              <div className="mb-5 p-3.5 bg-white border border-stone-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">Sample KYC ID Generator:</span>{" "}
                  Active ID <code className="font-mono font-bold text-amber-800">{kycNumber}</code>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateNewKycOnly}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-700" />
                    <span>Generate Sample KYC ID</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerateSampleApplicantAndKyc(currentRoleForKyc)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span>Auto-Fill Sample Applicant + KYC</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 1: VOLUNTEER SIGNUP (POST /api/auth/signup) */}
            {activeTab === "VOLUNTEER" && (
              <form onSubmit={handleVolunteerSignup} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="vol-fullname"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Volunteer Full Legal Name *
                    </label>
                    <input
                      id="vol-fullname"
                      type="text"
                      required
                      placeholder="e.g. Biswajit Nayak"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="vol-kyc-number"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      KYC / Aadhaar ID Number *
                    </label>
                    <input
                      id="vol-kyc-number"
                      type="text"
                      required
                      value={kycNumber}
                      onChange={(e) => {
                        setCustomUploadedKyc(null);
                        setKycNumber(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="vol-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="vol-email"
                      type="email"
                      required
                      placeholder="biswajit@odisharescue.in"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="vol-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Password (min 6 chars) *
                    </label>
                    <input
                      id="vol-password"
                      type="password"
                      minLength={6}
                      required
                      placeholder="Minimum 6 characters"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Or Upload Custom KYC Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileToBase64(e, setCustomUploadedKyc)}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="mobile-full-button inline-flex items-center px-5 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {loading
                      ? "Submitting to Verification Queue..."
                      : "Submit Volunteer for Admin Verification"}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: VETERINARIAN SIGNUP (POST /api/veterinarians/signup) */}
            {activeTab === "VETERINARIAN" && (
              <form onSubmit={handleVeterinarianSignup} className="space-y-4">
                <div>
                  <label
                    htmlFor="vet-fullname"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Veterinary Surgeon Full Name *
                  </label>
                  <input
                    id="vet-fullname"
                    type="text"
                    required
                    placeholder="e.g. Dr. Priyabrata Rout (B.V.Sc & A.H.)"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="vet-kyc"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      KYC / Aadhaar ID Number *
                    </label>
                    <input
                      id="vet-kyc"
                      type="text"
                      required
                      value={kycNumber}
                      onChange={(e) => {
                        setCustomUploadedKyc(null);
                        setKycNumber(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="vet-license"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      B.V.Sc Council License No. *
                    </label>
                    <input
                      id="vet-license"
                      type="text"
                      required
                      value={vetLicenseNumber}
                      onChange={(e) => {
                        setCustomUploadedDegree(null);
                        setVetLicenseNumber(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="vet-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Official Email Address *
                    </label>
                    <input
                      id="vet-email"
                      type="email"
                      required
                      placeholder="dr.rout@ouatvet.org"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="vet-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Password (min 6 chars) *
                    </label>
                    <input
                      id="vet-password"
                      type="password"
                      minLength={6}
                      required
                      placeholder="Minimum 6 characters"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Custom KYC</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileToBase64(e, setCustomUploadedKyc)}
                        className="hidden"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Custom Degree</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileToBase64(e, setCustomUploadedDegree)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="mobile-full-button inline-flex items-center px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {loading
                      ? "Submitting..."
                      : "Submit Veterinarian for Admin Verification"}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: CREATE ADMIN ACCOUNT (POST /api/auth/register-admin) */}
            {activeTab === "CREATE_ADMIN" && (
              <form onSubmit={handleCreateCustomAdmin} className="space-y-4">
                <p className="text-xs text-slate-600">
                  Create a new Chief Administrator account directly in the backend via{" "}
                  <code className="font-mono">POST /api/auth/register-admin</code> and sign in
                  immediately with full Admin Console permissions.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-fullname"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Administrator Full Name *
                    </label>
                    <input
                      id="admin-fullname"
                      type="text"
                      required
                      placeholder="e.g. Rajeshwar Mohapatra"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-kyc"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Admin Government KYC ID *
                    </label>
                    <input
                      id="admin-kyc"
                      type="text"
                      required
                      value={kycNumber}
                      onChange={(e) => {
                        setCustomUploadedKyc(null);
                        setKycNumber(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Admin Email Address *
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      placeholder="admin2@straycare.org"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Admin Password (min 6 chars) *
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      minLength={6}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="mobile-full-button inline-flex items-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {loading ? "Creating Admin..." : "Create & Sign In as Administrator"}
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleRegisterHardcodedAdmin}
                    className="mobile-full-button inline-flex items-center px-4 py-2.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Use Default Hardcoded Admin (admin@straycare.org)
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: SIGN IN (POST /api/auth/login) */}
            {activeTab === "LOGIN" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Account Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-700"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="mobile-full-button inline-flex items-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {loading ? "Signing In..." : "Sign In to Portal"}
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleRegisterHardcodedAdmin}
                    className="mobile-full-button inline-flex items-center px-4 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Instant Hardcoded Admin Login
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Panel: Live Sample KYC ID Card Preview & Quick Credentials Reference */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-800 mb-1">
                  Live E-KYC Credential Preview &amp; Role Presets
                </p>
                <h3 className="text-lg font-bold text-slate-900">
                  Generated Sample KYC Identity Card
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  This live KYC credential card is attached to your submission and sent to the
                  Administrative Verification Console below.
                </p>
              </div>
              <ShieldCheck className="w-6 h-6 text-amber-700 shrink-0" />
            </div>

            {/* Live Visual Preview of Generated KYC ID Card (+ Vet Degree when Veterinarian tab active) */}
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-white border border-stone-200 rounded-xl p-3">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-slate-800">
                    Government E-KYC Document Preview ({currentRoleForKyc})
                  </span>
                  <span className="font-mono font-semibold text-amber-800">{kycNumber}</span>
                </div>
                <img
                  src={effectiveKycImage}
                  alt={`Generated KYC card for ${fullName}`}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-48 object-contain rounded-lg border border-stone-200 bg-stone-50"
                />
              </div>

              {activeTab === "VETERINARIAN" && (
                <div className="bg-white border border-stone-200 rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-slate-800">
                      OUAT B.V.Sc Degree Certificate Preview
                    </span>
                    <span className="font-mono font-semibold text-emerald-800">
                      {vetLicenseNumber}
                    </span>
                  </div>
                  <img
                    src={effectiveDegreeImage}
                    alt={`Generated B.V.Sc degree certificate for ${fullName}`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-44 object-contain rounded-lg border border-stone-200 bg-stone-50"
                  />
                </div>
              )}
            </div>

            {/* Quick Credential Presets for Testing Sign In */}
            <div className="pt-2 border-t border-stone-200">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Configured Backend Credentials (Click to Fill Sign-In):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("LOGIN");
                    setLoginEmail("admin@straycare.org");
                    setLoginPassword("Admin@123");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-slate-800 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                  <span>Admin: admin@straycare.org / Admin@123</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("LOGIN");
                    setLoginEmail("volunteer@straycare.org");
                    setLoginPassword("Volunteer@123");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-slate-800 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-slate-600" />
                  <span>Volunteer: volunteer@straycare.org</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("LOGIN");
                    setLoginEmail("dr.mishra@ouatvet.org");
                    setLoginPassword("VetCare@123");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-slate-800 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Vet: dr.mishra@ouatvet.org</span>
                </button>
              </div>
            </div>

            {currentUser && (
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg text-xs text-emerald-900">
                Active Session: <strong>{currentUser.fullName}</strong> ({currentUser.email}) · Role:{" "}
                <strong className="font-mono">{currentUser.role}</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
