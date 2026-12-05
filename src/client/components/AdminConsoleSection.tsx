import React, { useState } from "react";
import {
  Check,
  X,
  Plus,
  Edit3,
  Power,
  Trash2,
  Send,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  AuthUser,
  PendingVolunteer,
  PendingVeterinarianItem,
  CampaignAd,
  TelegramLog,
  SAMPLE_IMAGE_HERO,
  SAMPLE_IMAGE_CAMP,
} from "../types";
import {
  generateRandomKycNumber,
  generateSampleKycSvgDataUrl,
  getNextSampleApplicant,
} from "../utils/kycGenerator";

interface AdminConsoleSectionProps {
  currentUser: AuthUser | null;
  activeAdminTab: "VOLUNTEERS" | "VETERINARIANS" | "ADMINS" | "ADS" | "TELEGRAM";
  onChangeAdminTab: (
    tab: "VOLUNTEERS" | "VETERINARIANS" | "ADMINS" | "ADS" | "TELEGRAM"
  ) => void;
  highlightedApplicantId: string | null;
  pendingVolunteers: PendingVolunteer[];
  pendingVets: PendingVeterinarianItem[];
  adminUsers: AuthUser[];
  adminAds: CampaignAd[];
  telegramLogs: TelegramLog[];
  defaultTelegramSecret: string;
  onApproveVolunteer: (id: string) => Promise<void>;
  onRejectVolunteer: (id: string) => Promise<void>;
  onApproveVet: (id: string) => Promise<void>;
  onRejectVet: (id: string) => Promise<void>;
  onRefreshAdminData: () => Promise<void>;
  onAdminCreatedOrSwitched: (admin: AuthUser) => void;
}

export const AdminConsoleSection: React.FC<AdminConsoleSectionProps> = ({
  currentUser,
  activeAdminTab,
  onChangeAdminTab,
  highlightedApplicantId,
  pendingVolunteers,
  pendingVets,
  adminUsers,
  adminAds,
  telegramLogs,
  defaultTelegramSecret,
  onApproveVolunteer,
  onRejectVolunteer,
  onApproveVet,
  onRejectVet,
  onRefreshAdminData,
  onAdminCreatedOrSwitched,
}) => {
  // Inspect KYC Modal / Expand state
  const [inspectedDoc, setInspectedDoc] = useState<{
    title: string;
    imageUrl: string;
    secondaryImageUrl?: string;
  } | null>(null);

  // Create Admin inside Admin Console state
  const [newAdminName, setNewAdminName] = useState("Lipsa Priyadarshini (Cuttack Admin)");
  const [newAdminEmail, setNewAdminEmail] = useState("lipsa.admin@straycare.org");
  const [newAdminPassword, setNewAdminPassword] = useState("Admin@123");
  const [newAdminKycCode, setNewAdminKycCode] = useState(() =>
    generateRandomKycNumber(505)
  );

  // Ad Create / Edit Form State
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [adType, setAdType] = useState<"ANNOUNCEMENT" | "SPONSOR">("ANNOUNCEMENT");
  const [adTitle, setAdTitle] = useState("");
  const [adDescription, setAdDescription] = useState("");
  const [adCity, setAdCity] = useState<"ALL" | "BHUBANESWAR" | "CUTTACK">("ALL");
  const [adLinkUrl, setAdLinkUrl] = useState("");
  const [adImage, setAdImage] = useState(SAMPLE_IMAGE_CAMP);
  const [adStartDate, setAdStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [adEndDate, setAdEndDate] = useState("");

  // Telegram Webhook Tester State
  const [tgSecret, setTgSecret] = useState(
    defaultTelegramSecret || "sewa-telegram-webhook-secret-2026"
  );
  const [tgChatId, setTgChatId] = useState("918273645");
  const [tgText, setTgText] = useState(
    "Urgent stray dog rescue requested near Master Canteen Square, Bhubaneswar"
  );

  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetAdForm = () => {
    setEditingAdId(null);
    setAdType("ANNOUNCEMENT");
    setAdTitle("");
    setAdDescription("");
    setAdCity("ALL");
    setAdLinkUrl("");
    setAdImage(SAMPLE_IMAGE_CAMP);
    setAdEndDate("");
  };

  const startEditingAd = (ad: CampaignAd) => {
    setEditingAdId(ad._id);
    setAdType(ad.type);
    setAdTitle(ad.title);
    setAdDescription(ad.description || "");
    setAdCity(ad.city);
    setAdLinkUrl(ad.linkUrl || "");
    setAdImage(ad.image || SAMPLE_IMAGE_CAMP);
    setAdStartDate(
      ad.startDate ? new Date(ad.startDate).toISOString().slice(0, 10) : ""
    );
    setAdEndDate(
      ad.endDate ? new Date(ad.endDate).toISOString().slice(0, 10) : ""
    );
  };

  const handleCreateAdminInConsole = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);
    setSubmitting(true);

    try {
      const kycSvgUrl = generateSampleKycSvgDataUrl({
        fullName: newAdminName.trim(),
        email: newAdminEmail.trim(),
        role: "ADMIN",
        kycNumber: newAdminKycCode,
      });

      const res = await fetch("/api/auth/register-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newAdminName.trim(),
          email: newAdminEmail.trim(),
          password: newAdminPassword,
          adharPic: kycSvgUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          type: "error",
          text: data.message || "Failed to create administrator.",
        });
      } else {
        onAdminCreatedOrSwitched({
          _id: data._id,
          fullName: data.fullName,
          email: data.email,
          role: "ADMIN",
        });
        await onRefreshAdminData();
        setStatusBanner({
          type: "success",
          text: `Created & activated Administrator "${data.fullName}" (${data.email}) with KYC ID ${newAdminKycCode}.`,
        });
        const nextSample = getNextSampleApplicant("ADMIN");
        setNewAdminName(nextSample.fullName);
        setNewAdminEmail(nextSample.email);
        setNewAdminKycCode(nextSample.kycNumber);
      }
    } catch {
      setStatusBanner({
        type: "error",
        text: "Network error while creating administrator.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);
    setSubmitting(true);

    try {
      const url = editingAdId ? `/api/admin/ads/${editingAdId}` : "/api/admin/ads";
      const method = editingAdId ? "PATCH" : "POST";

      const payload: Record<string, any> = {
        type: adType,
        title: adTitle.trim(),
        description: adDescription.trim(),
        city: adCity,
        linkUrl: adLinkUrl.trim(),
        image: adImage,
      };
      if (adStartDate) payload.startDate = new Date(adStartDate).toISOString();
      if (adEndDate) payload.endDate = new Date(adEndDate).toISOString();

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner({
          type: "error",
          text: data.message || "Could not save campaign notice.",
        });
      } else {
        setStatusBanner({
          type: "success",
          text: editingAdId
            ? `Updated campaign "${data.title}".`
            : `Published new ${data.type.toLowerCase()} "${data.title}".`,
        });
        resetAdForm();
        await onRefreshAdminData();
      }
    } catch {
      setStatusBanner({
        type: "error",
        text: "Network error while saving campaign.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAd = async (id: string) => {
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/admin/ads/${id}/toggle`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (res.ok) {
        setStatusBanner({
          type: "success",
          text: `Campaign status toggled to ${data.isActive ? "Active" : "Hidden"}.`,
        });
        await onRefreshAdminData();
      }
    } catch {
      setStatusBanner({
        type: "error",
        text: "Failed to toggle campaign visibility.",
      });
    }
  };

  const handleDeleteAd = async (id: string) => {
    setStatusBanner(null);
    try {
      const res = await fetch(`/api/admin/ads/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setStatusBanner({
          type: "success",
          text: "Campaign deleted permanently.",
        });
        await onRefreshAdminData();
      }
    } catch {
      setStatusBanner({
        type: "error",
        text: "Failed to delete campaign.",
      });
    }
  };

  const handleSendTelegramWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/telegram/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Telegram-Bot-Api-Secret-Token": tgSecret,
        },
        body: JSON.stringify({
          message: {
            chat: { id: Number(tgChatId) || 918273645 },
            text: tgText,
          },
        }),
      });

      if (res.status === 403) {
        setStatusBanner({
          type: "error",
          text: "403 Forbidden: X-Telegram-Bot-Api-Secret-Token header did not match TELEGRAM_WEBHOOK_SECRET.",
        });
      } else if (res.ok) {
        const data = await res.json();
        setStatusBanner({
          type: "success",
          text: `Telegram Webhook 200 OK — Bot response: "${data.reply || "Processed"}"`,
        });
        await onRefreshAdminData();
      } else {
        setStatusBanner({
          type: "error",
          text: `Telegram Webhook returned status ${res.status}`,
        });
      }
    } catch {
      setStatusBanner({
        type: "error",
        text: "Network error calling POST /api/telegram/webhook.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="admin-console" className="py-12 bg-white">
      <div className="responsive-shell">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-amber-800 mb-1">
              Chief Administrator Command Center · /api/admin/* &amp; /api/telegram/*
            </p>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Administrative Verification, Sponsor Manager &amp; Bot Console
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Verify pending Volunteers and Veterinarians submitted from the Responder Portal,
              inspect their generated KYC ID cards, create new Admin accounts, or manage civic
              campaigns.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Admin Console Sections"
            className="responsive-tablist flex flex-wrap items-center gap-1.5 p-1.5 bg-stone-200/80 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeAdminTab === "VOLUNTEERS"}
              onClick={() => onChangeAdminTab("VOLUNTEERS")}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeAdminTab === "VOLUNTEERS"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pending Volunteers ({pendingVolunteers.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeAdminTab === "VETERINARIANS"}
              onClick={() => onChangeAdminTab("VETERINARIANS")}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeAdminTab === "VETERINARIANS"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pending Veterinarians ({pendingVets.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeAdminTab === "ADMINS"}
              onClick={() => onChangeAdminTab("ADMINS")}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeAdminTab === "ADMINS"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Create &amp; Manage Admins ({adminUsers.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeAdminTab === "ADS"}
              onClick={() => onChangeAdminTab("ADS")}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeAdminTab === "ADS"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Announcements &amp; Sponsors ({adminAds.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeAdminTab === "TELEGRAM"}
              onClick={() => onChangeAdminTab("TELEGRAM")}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeAdminTab === "TELEGRAM"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Telegram Webhook ({telegramLogs.length})
            </button>
          </div>
        </div>

        {statusBanner && (
          <div
            role="status"
            className={`mb-6 p-4 rounded-lg border text-sm flex items-start gap-3 ${
              statusBanner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-900"
            }`}
          >
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            )}
            <span>{statusBanner.text}</span>
          </div>
        )}

        {/* KYC Document Lightbox Preview Drawer */}
        {inspectedDoc && (
          <div className="mb-6 p-5 bg-stone-100 border border-stone-300 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                KYC Document Inspection: {inspectedDoc.title}
              </h3>
              <button
                type="button"
                onClick={() => setInspectedDoc(null)}
                className="px-3 py-1 text-xs font-semibold bg-white border border-stone-300 rounded-md text-slate-700 hover:bg-stone-50"
              >
                Close Preview
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-3 rounded-lg border border-stone-200">
                <p className="text-xs font-semibold text-slate-600 mb-2">
                  Primary Government E-KYC ID Card
                </p>
                <img
                  src={inspectedDoc.imageUrl}
                  alt={inspectedDoc.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-64 object-contain rounded"
                />
              </div>
              {inspectedDoc.secondaryImageUrl && (
                <div className="bg-white p-3 rounded-lg border border-stone-200">
                  <p className="text-xs font-semibold text-slate-600 mb-2">
                    OUAT B.V.Sc Veterinary Degree Certificate
                  </p>
                  <img
                    src={inspectedDoc.secondaryImageUrl}
                    alt={`${inspectedDoc.title} Degree`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-64 object-contain rounded"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 1: Pending Volunteers (GET /api/admin/users/pending, POST /approve, DELETE /reject) */}
        {activeAdminTab === "VOLUNTEERS" && (
          <div className="space-y-4">
            {pendingVolunteers.length === 0 ? (
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-8 text-center text-sm text-slate-600">
                All pending volunteer applications have been verified. Submit a new Volunteer
                application in the Responder Portal above to see it appear here immediately.
              </div>
            ) : (
              pendingVolunteers.map((vol) => {
                const isNewlyAdded = highlightedApplicantId === vol._id;
                return (
                  <div
                    key={vol._id}
                    className={`border rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                      isNewlyAdded
                        ? "bg-amber-50/70 border-amber-400"
                        : "bg-stone-50 border-stone-200"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
                      <img
                        src={vol.adharPic || SAMPLE_IMAGE_HERO}
                        alt={`KYC ID proof for ${vol.fullName}`}
                        referrerPolicy="no-referrer"
                        className="w-full sm:w-36 h-24 rounded-lg object-contain border border-stone-300 bg-white shrink-0"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-amber-800">
                            {isNewlyAdded
                              ? "Newly Submitted Volunteer · Ready for KYC Verification"
                              : "Volunteer Applicant"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Submitted{" "}
                            {new Date(vol.createdAt).toLocaleString("en-IN", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">
                          {vol.fullName}
                        </h3>
                        <p className="text-xs text-slate-600 font-mono mt-0.5">
                          {vol.email}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setInspectedDoc({
                              title: `${vol.fullName} (${vol.email})`,
                              imageUrl: vol.adharPic || SAMPLE_IMAGE_HERO,
                            })
                          }
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-amber-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect Full KYC ID Card</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                      <button
                        type="button"
                        onClick={async () => {
                          await onApproveVolunteer(vol._id);
                          setStatusBanner({
                            type: "success",
                            text: `Approved volunteer ${vol.fullName} (${vol.email}). They can now sign in to the portal.`,
                          });
                        }}
                        className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Volunteer</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onRejectVolunteer(vol._id);
                          setStatusBanner({
                            type: "success",
                            text: `Rejected and removed pending volunteer ${vol.fullName}.`,
                          });
                        }}
                        className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Pending Veterinarians (GET /api/admin/veterinarians/pending, POST /approve, DELETE /reject) */}
        {activeAdminTab === "VETERINARIANS" && (
          <div className="space-y-4">
            {pendingVets.length === 0 ? (
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-8 text-center text-sm text-slate-600">
                All pending veterinarian applications have been reviewed. Submit a new Veterinarian
                application in the Responder Portal above to verify their KYC and B.V.Sc degree here.
              </div>
            ) : (
              pendingVets.map((vet) => {
                const isNewlyAdded = highlightedApplicantId === vet._id;
                return (
                  <div
                    key={vet._id}
                    className={`border rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                      isNewlyAdded
                        ? "bg-amber-50/70 border-amber-400"
                        : "bg-stone-50 border-stone-200"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
                      <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                        <img
                          src={vet.adharPic || SAMPLE_IMAGE_CAMP}
                          alt={`KYC ID for ${vet.fullName}`}
                          referrerPolicy="no-referrer"
                          className="w-1/2 sm:w-28 h-20 rounded-lg object-contain border border-stone-300 bg-white"
                        />
                        <img
                          src={vet.degreeProof || SAMPLE_IMAGE_HERO}
                          alt={`B.V.Sc Degree Certificate for ${vet.fullName}`}
                          referrerPolicy="no-referrer"
                          className="w-1/2 sm:w-28 h-20 rounded-lg object-contain border border-stone-300 bg-white"
                        />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-emerald-800">
                            {isNewlyAdded
                              ? "Newly Submitted Veterinarian · Ready for Verification"
                              : "Veterinary Surgeon Applicant"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>KYC ID + B.V.Sc Degree Attached</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">
                          {vet.fullName}
                        </h3>
                        <p className="text-xs text-slate-600 font-mono mt-0.5">
                          {vet.email}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setInspectedDoc({
                              title: `${vet.fullName} (${vet.email})`,
                              imageUrl: vet.adharPic || SAMPLE_IMAGE_CAMP,
                              secondaryImageUrl: vet.degreeProof || SAMPLE_IMAGE_HERO,
                            })
                          }
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-amber-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect KYC &amp; Degree Proofs</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                      <button
                        type="button"
                        onClick={async () => {
                          await onApproveVet(vet._id);
                          setStatusBanner({
                            type: "success",
                            text: `Approved veterinarian ${vet.fullName} and published to Verified Veterinary Surgeons On-Call.`,
                          });
                        }}
                        className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Veterinarian</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onRejectVet(vet._id);
                          setStatusBanner({
                            type: "success",
                            text: `Rejected pending veterinarian ${vet.fullName}.`,
                          });
                        }}
                        className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Create & Manage Admins (POST /api/auth/register-admin & GET /api/auth/admins) */}
        {activeAdminTab === "ADMINS" && (
          <div className="dual-panel-grid items-start">
            <form
              onSubmit={handleCreateAdminInConsole}
              className="bg-stone-50 border border-stone-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Create New Admin Account (POST /api/auth/register-admin)
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Provision an additional Administrator with a generated Government KYC ID.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const s = getNextSampleApplicant("ADMIN");
                    setNewAdminName(s.fullName);
                    setNewAdminEmail(s.email);
                    setNewAdminKycCode(s.kycNumber);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-md"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                  <span>Generate Sample Admin + KYC</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="console-admin-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Administrator Name *
                  </label>
                  <input
                    id="console-admin-name"
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="console-admin-kyc"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Generated KYC Number *
                  </label>
                  <input
                    id="console-admin-kyc"
                    type="text"
                    required
                    value={newAdminKycCode}
                    onChange={(e) => setNewAdminKycCode(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="console-admin-email"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Admin Email *
                  </label>
                  <input
                    id="console-admin-email"
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="console-admin-pass"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Admin Password *
                  </label>
                  <input
                    id="console-admin-pass"
                    type="password"
                    minLength={6}
                    required
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mobile-full-button inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create &amp; Activate New Administrator</span>
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                Active Backend Administrators ({adminUsers.length})
              </h3>
              {adminUsers.map((adm) => {
                const isCurrent = currentUser?.email === adm.email;
                return (
                  <div
                    key={adm._id}
                    className="bg-stone-50 border border-stone-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-amber-800">
                          ROLE: ADMIN
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {adm.email === "admin@straycare.org"
                            ? "Hardcoded Root Admin"
                            : "Custom Provisioned Admin"}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                        {adm.fullName}
                      </h4>
                      <p className="text-xs font-mono text-slate-600">{adm.email}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAdminCreatedOrSwitched(adm);
                        setStatusBanner({
                          type: "success",
                          text: `Switched active Admin session to ${adm.fullName} (${adm.email}).`,
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? "bg-emerald-700 text-white"
                          : "bg-white hover:bg-stone-100 border border-stone-300 text-slate-800"
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{isCurrent ? "Active Admin Session" : "Use This Admin"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Announcements & Sponsor Campaigns Manager */}
        {activeAdminTab === "ADS" && (
          <div className="dual-panel-grid items-start">
            <form
              onSubmit={handleSaveAd}
              className="bg-stone-50 border border-stone-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  {editingAdId
                    ? "Update Existing Campaign (PATCH /api/admin/ads/:id)"
                    : "Publish New Campaign (POST /api/admin/ads)"}
                </h3>
                {editingAdId && (
                  <button
                    type="button"
                    onClick={resetAdForm}
                    className="text-xs font-semibold text-amber-800 hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ad-type"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Campaign Type *
                  </label>
                  <select
                    id="ad-type"
                    value={adType}
                    onChange={(e) =>
                      setAdType(e.target.value as "ANNOUNCEMENT" | "SPONSOR")
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-slate-900"
                  >
                    <option value="ANNOUNCEMENT">Civic Announcement</option>
                    <option value="SPONSOR">Community Sponsor</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ad-city"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Target City
                  </label>
                  <select
                    id="ad-city"
                    value={adCity}
                    onChange={(e) =>
                      setAdCity(
                        e.target.value as "ALL" | "BHUBANESWAR" | "CUTTACK"
                      )
                    }
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-slate-900"
                  >
                    <option value="ALL">All (Bhubaneswar &amp; Cuttack)</option>
                    <option value="BHUBANESWAR">Bhubaneswar Only</option>
                    <option value="CUTTACK">Cuttack Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ad-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Headline Title *
                </label>
                <input
                  id="ad-title"
                  type="text"
                  required
                  placeholder="e.g. Sunday Anti-Rabies Vaccination Drive — Patia"
                  value={adTitle}
                  onChange={(e) => setAdTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="ad-desc"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Campaign Details
                </label>
                <textarea
                  id="ad-desc"
                  rows={2}
                  placeholder="Include schedule, ward details, or sponsor contribution..."
                  value={adDescription}
                  onChange={(e) => setAdDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="ad-link"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    External Link URL
                  </label>
                  <input
                    id="ad-link"
                    type="url"
                    placeholder="https://bmc.gov.in"
                    value={adLinkUrl}
                    onChange={(e) => setAdLinkUrl(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ad-start"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Start Date
                  </label>
                  <input
                    id="ad-start"
                    type="date"
                    value={adStartDate}
                    onChange={(e) => setAdStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ad-end"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    End Date (Optional)
                  </label>
                  <input
                    id="ad-end"
                    type="date"
                    value={adEndDate}
                    onChange={(e) => setAdEndDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mobile-full-button inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {editingAdId ? "Save Campaign Changes" : "Publish Campaign"}
                </span>
              </button>
            </form>

            <div className="space-y-3">
              {adminAds.map((ad) => (
                <div
                  key={ad._id}
                  className="bg-stone-50 border border-stone-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{ad.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>City: {ad.city}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          ad.isActive ? "text-emerald-700" : "text-slate-500"
                        }`}
                      >
                        {ad.isActive ? "Visible (Active)" : "Hidden (Inactive)"}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">
                      {ad.title}
                    </h4>
                    {ad.description && (
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                        {ad.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditingAd(ad)}
                      title="Edit campaign"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-slate-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleAd(ad._id)}
                      title="Toggle active state"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white hover:bg-stone-100 border border-stone-300 rounded-lg text-slate-700"
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{ad.isActive ? "Hide" : "Show"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAd(ad._id)}
                      title="Delete campaign"
                      aria-label={`Delete campaign ${ad.title}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Telegram Bot Webhook Simulator */}
        {activeAdminTab === "TELEGRAM" && (
          <div className="dual-panel-grid items-start">
            <form
              onSubmit={handleSendTelegramWebhook}
              className="bg-stone-50 border border-stone-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Test Telegram Bot Webhook (POST /api/telegram/webhook)
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Dispatches a real webhook payload with the{" "}
                  <code className="font-mono">X-Telegram-Bot-Api-Secret-Token</code> header.
                </p>
              </div>

              <div>
                <label
                  htmlFor="tg-secret"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  X-Telegram-Bot-Api-Secret-Token Header
                </label>
                <input
                  id="tg-secret"
                  type="text"
                  required
                  value={tgSecret}
                  onChange={(e) => setTgSecret(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono bg-white border border-stone-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="tg-chatid"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Telegram Chat ID
                </label>
                <input
                  id="tg-chatid"
                  type="number"
                  required
                  value={tgChatId}
                  onChange={(e) => setTgChatId(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono tabular-nums bg-white border border-stone-300 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="tg-message"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Incoming Bot Message Text
                </label>
                <input
                  id="tg-message"
                  type="text"
                  required
                  value={tgText}
                  onChange={(e) => setTgText(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mobile-full-button inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Trigger Webhook Delivery</span>
              </button>
            </form>

            <div className="bg-stone-50 border border-stone-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-slate-900 mb-3">
                Recent Telegram Webhook Activity Log
              </h3>
              <div className="divide-y divide-stone-200">
                {telegramLogs.map((log) => (
                  <div key={log.id} className="py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between text-slate-500 font-mono tabular-nums">
                      <span>Chat #{log.chatId}</span>
                      <span>
                        {new Date(log.timestamp).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-slate-800">
                      <strong>Incoming:</strong> {log.incomingText}
                    </p>
                    <p className="text-emerald-800 font-mono">
                      <strong>Bot Echo:</strong> {log.botReply}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
