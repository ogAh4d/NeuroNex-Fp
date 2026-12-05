import React, { useEffect, useState, useCallback } from "react";
import { Menu, X } from "lucide-react";
import {
  AuthUser,
  ApprovedVeterinarian,
  CampaignAd,
  PendingVolunteer,
  PendingVeterinarianItem,
  StrayReport,
  TelegramLog,
  SAMPLE_IMAGE_HERO,
} from "./types";
import { ReportFormSection } from "./components/ReportFormSection";
import { CommunityAdsSection } from "./components/CommunityAdsSection";
import { JoinNetworkSection } from "./components/JoinNetworkSection";
import { DispatchLedgerSection } from "./components/DispatchLedgerSection";
import { AdminConsoleSection } from "./components/AdminConsoleSection";

export function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>({
    _id: "675000000000000000000001",
    fullName: "Sewa Odisha Chief Administrator",
    email: "admin@straycare.org",
    role: "ADMIN",
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Admin Console active tab & newly submitted highlight
  const [activeAdminTab, setActiveAdminTab] = useState<
    "VOLUNTEERS" | "VETERINARIANS" | "ADMINS" | "ADS" | "TELEGRAM"
  >("VOLUNTEERS");
  const [highlightedApplicantId, setHighlightedApplicantId] = useState<string | null>(null);

  // Public data states
  const [ads, setAds] = useState<CampaignAd[]>([]);
  const [adCityFilter, setAdCityFilter] = useState<"ALL" | "BHUBANESWAR" | "CUTTACK">("ALL");
  const [adTypeFilter, setAdTypeFilter] = useState<"ALL" | "ANNOUNCEMENT" | "SPONSOR">("ALL");
  const [veterinarians, setVeterinarians] = useState<ApprovedVeterinarian[]>([]);

  // Protected Reports Ledger states (GET /api/reports)
  const [reports, setReports] = useState<StrayReport[]>([]);
  const [totalReports, setTotalReports] = useState(0);
  const [reportPage, setReportPage] = useState(1);
  const [reportTotalPages, setReportTotalPages] = useState(1);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportCityFilter, setReportCityFilter] = useState("");
  const [reportStatusFilter, setReportStatusFilter] = useState("");
  const [reportAnimalFilter, setReportAnimalFilter] = useState("");
  const [reportVaccFilter, setReportVaccFilter] = useState("");

  // Admin queues, admin accounts & logs
  const [pendingVolunteers, setPendingVolunteers] = useState<PendingVolunteer[]>([]);
  const [pendingVets, setPendingVets] = useState<PendingVeterinarianItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<AuthUser[]>([]);
  const [adminAds, setAdminAds] = useState<CampaignAd[]>([]);
  const [telegramLogs, setTelegramLogs] = useState<TelegramLog[]>([]);
  const [defaultTelegramSecret, setDefaultTelegramSecret] = useState(
    "sewa-telegram-webhook-secret-2026"
  );

  // 1. Check current authenticated session (GET /api/auth/check)
  const fetchCurrentAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/check");
      if (res.ok) {
        const user = await res.json();
        if (user) {
          setCurrentUser(user);
        }
      }
    } catch {
      // keep default configured admin active
    }
  }, []);

  // 2. Fetch Public Active Ads (GET /api/ads)
  const fetchPublicAds = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (adCityFilter !== "ALL") params.set("city", adCityFilter);
      if (adTypeFilter !== "ALL") params.set("type", adTypeFilter);
      const res = await fetch(`/api/ads?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setAds(data);
      }
    } catch {
      // ignore
    }
  }, [adCityFilter, adTypeFilter]);

  // 3. Fetch Public Verified Veterinarians (GET /api/veterinarians)
  const fetchVeterinarians = useCallback(async () => {
    try {
      const res = await fetch("/api/veterinarians");
      if (res.ok) {
        const data = await res.json();
        setVeterinarians(data);
      }
    } catch {
      // ignore
    }
  }, []);

  // 4. Fetch Protected Reports (GET /api/reports)
  const fetchReports = useCallback(async () => {
    setReportsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(reportPage),
        limit: "10",
      });
      if (reportCityFilter) params.set("city", reportCityFilter);
      if (reportStatusFilter) params.set("status", reportStatusFilter);
      if (reportAnimalFilter) params.set("animalType", reportAnimalFilter);
      if (reportVaccFilter) params.set("vaccinationStatus", reportVaccFilter);

      const res = await fetch(`/api/reports?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports || []);
        setTotalReports(data.total || 0);
        setReportTotalPages(data.totalPages || 1);
      }
    } catch {
      // ignore
    } finally {
      setReportsLoading(false);
    }
  }, [
    reportPage,
    reportCityFilter,
    reportStatusFilter,
    reportAnimalFilter,
    reportVaccFilter,
  ]);

  // 5. Always Fetch Admin Verification Queues, Admin List & Telegram Logs
  const fetchAdminData = useCallback(async () => {
    try {
      const [volsRes, vetsRes, allAdsRes, adminsRes, tgRes] = await Promise.all([
        fetch("/api/admin/users/pending"),
        fetch("/api/admin/veterinarians/pending"),
        fetch("/api/admin/ads"),
        fetch("/api/auth/admins"),
        fetch("/api/telegram/logs"),
      ]);

      if (volsRes.ok) setPendingVolunteers(await volsRes.json());
      if (vetsRes.ok) setPendingVets(await vetsRes.json());
      if (allAdsRes.ok) setAdminAds(await allAdsRes.json());
      if (adminsRes.ok) setAdminUsers(await adminsRes.json());
      if (tgRes.ok) {
        const tgData = await tgRes.json();
        setTelegramLogs(tgData.logs || []);
        if (tgData.defaultSecret) setDefaultTelegramSecret(tgData.defaultSecret);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchCurrentAuth();
    fetchVeterinarians();
    fetchAdminData();
  }, [fetchCurrentAuth, fetchVeterinarians, fetchAdminData]);

  useEffect(() => {
    fetchPublicAds();
  }, [fetchPublicAds]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleQuickAdminLogin = async () => {
    try {
      const res = await fetch("/api/auth/register-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser({
          _id: data._id,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
        });
        await Promise.all([fetchAdminData(), fetchReports()]);
      }
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
    } catch {
      // ignore
    }
  };

  const handleResolveReport = async (id: string) => {
    const res = await fetch(`/api/admin/reports/${id}/resolve`, {
      method: "PATCH",
    });
    if (res.ok) {
      await fetchReports();
    }
  };

  const handleDeleteReport = async (id: string) => {
    const res = await fetch(`/api/admin/reports/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchReports();
    }
  };

  const handleApproveVolunteer = async (id: string) => {
    const res = await fetch(`/api/admin/users/${id}/approve`, {
      method: "POST",
    });
    if (res.ok) {
      await fetchAdminData();
    }
  };

  const handleRejectVolunteer = async (id: string) => {
    const res = await fetch(`/api/admin/users/${id}/reject`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchAdminData();
    }
  };

  const handleApproveVet = async (id: string) => {
    const res = await fetch(`/api/admin/veterinarians/${id}/approve`, {
      method: "POST",
    });
    if (res.ok) {
      await Promise.all([fetchAdminData(), fetchVeterinarians()]);
    }
  };

  const handleRejectVet = async (id: string) => {
    const res = await fetch(`/api/admin/veterinarians/${id}/reject`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchAdminData();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 on desktop, gap-3 on mobile */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-stone-200">
        <div className="responsive-shell flex items-center justify-between gap-3 md:gap-8 py-4">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Sewa StrayCare Odisha
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#report-stray"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Report Stray
            </a>
            <a
              href="#community-feed"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Community Feed
            </a>
            <a
              href="#join-network"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Responder Portal
            </a>
            <a
              href="#dispatch-ledger"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Dispatch Ledger
            </a>
            <a
              href="#admin-console"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Admin Console ({pendingVolunteers.length + pendingVets.length})
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2.5 shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Sign Out ({currentUser.role})
              </button>
            ) : (
              <button
                type="button"
                onClick={handleQuickAdminLogin}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Admin Quick Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
              className="md:hidden p-2 text-slate-700 hover:bg-stone-100 rounded-lg"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Menu Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="md:hidden border-t border-stone-200 bg-white px-4 py-3 flex flex-col gap-2.5 text-sm font-medium text-slate-700"
          >
            <a
              href="#report-stray"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-amber-800"
            >
              Report Stray Incident
            </a>
            <a
              href="#community-feed"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-amber-800"
            >
              Announcements &amp; Sponsors
            </a>
            <a
              href="#join-network"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-amber-800"
            >
              Responder Portal &amp; KYC Generator
            </a>
            <a
              href="#dispatch-ledger"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-amber-800"
            >
              Dispatch Ledger
            </a>
            <a
              href="#admin-console"
              onClick={() => setMobileNavOpen(false)}
              className="py-1.5 hover:text-amber-800"
            >
              Admin Console ({pendingVolunteers.length + pendingVets.length} Pending)
            </a>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="py-10 sm:py-12 border-b border-stone-200 bg-white">
          <div className="responsive-shell">
            <div className="hero-split-grid">
              <div className="flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-amber-800">
                      Bhubaneswar &amp; Cuttack Civic Animal Welfare Network
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Emergency Rescue &amp; ABC Vaccination Dispatch</span>
                  </div>

                  <h1
                    className="font-bold text-slate-900 tracking-tight leading-[1.12]"
                    style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.25rem)" }}
                  >
                    Coordinated Street Animal Rescue &amp; Veterinary Care Across Twin Cities.
                  </h1>

                  <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                    Report injured or unvaccinated street dogs, cattle, and cats in Bhubaneswar and
                    Cuttack. Verified volunteers and OUAT-certified veterinarians coordinate
                    on-ground medical response, sterilization, and reflective collar drives.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#report-stray"
                      className="mobile-full-button inline-flex items-center px-6 py-3 bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Report a Stray Animal Now
                    </a>
                    <a
                      href="#join-network"
                      className="mobile-full-button inline-flex items-center px-5 py-3 bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-900 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Responder KYC Signup &amp; Admin Creator
                    </a>
                  </div>

                  <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-slate-900">
                        Active Admin Console Access:
                      </span>{" "}
                      Hardcoded <code className="font-mono font-semibold">admin@straycare.org</code> /{" "}
                      <code className="font-mono font-semibold">Admin@123</code> or create custom
                      Admins below
                    </div>
                    <a
                      href="#admin-console"
                      className="font-semibold text-amber-800 hover:underline whitespace-nowrap shrink-0"
                    >
                      Open Verification Queue ({pendingVolunteers.length + pendingVets.length} Pending) →
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-100 min-h-[260px]">
                <img
                  src={SAMPLE_IMAGE_HERO}
                  alt="Sewa animal welfare volunteers and veterinarian treating a friendly street dog in Bhubaneswar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Full-Width 4-Column Quantitative Proof Row Below Hero Split */}
            <div className="kpi-quad-grid mt-8 pt-8 border-t border-stone-200">
              <div>
                <p className="text-xs text-slate-500">Twin-City Coverage</p>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  126 Civic Wards
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  67 BMC + 59 CMC sectors active
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Logged Dispatch Reports</p>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {totalReports || 4} Active Records
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  GeoJSON 2dsphere indexed
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Pending KYC Verifications</p>
                <p className="text-xl font-bold text-amber-800 font-mono tabular-nums mt-0.5">
                  {pendingVolunteers.length + pendingVets.length} In Queue
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {pendingVolunteers.length} Volunteers · {pendingVets.length} Vets
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Verified Veterinary Surgeons</p>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {veterinarians.length} On-Call Vets
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Aadhaar &amp; B.V.Sc degree verified
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: Public Report Creation (POST /api/reports) & Vet Directory (GET /api/veterinarians) */}
        <ReportFormSection
          veterinarians={veterinarians}
          onReportCreated={() => {
            fetchReports();
          }}
        />

        {/* Section 2: Public Announcements & Sponsors Feed (GET /api/ads) */}
        <CommunityAdsSection
          ads={ads}
          cityFilter={adCityFilter}
          typeFilter={adTypeFilter}
          onCityFilterChange={setAdCityFilter}
          onTypeFilterChange={setAdTypeFilter}
        />

        {/* Section 3: Responder Registration with Sample KYC Generator, Admin Creator & Login */}
        <JoinNetworkSection
          currentUser={currentUser}
          onAuthSuccess={(user) => {
            setCurrentUser(user);
            fetchReports();
            fetchAdminData();
          }}
          onVolunteerQueued={(newVol) => {
            setPendingVolunteers((prev) => [
              newVol,
              ...prev.filter((item) => item._id !== newVol._id),
            ]);
            setHighlightedApplicantId(newVol._id);
            setActiveAdminTab("VOLUNTEERS");
            fetchAdminData();
          }}
          onVeterinarianQueued={(newVet) => {
            setPendingVets((prev) => [
              newVet,
              ...prev.filter((item) => item._id !== newVet._id),
            ]);
            setHighlightedApplicantId(newVet._id);
            setActiveAdminTab("VETERINARIANS");
            fetchAdminData();
          }}
          onAdminCreated={(adminUser) => {
            setCurrentUser(adminUser);
            setAdminUsers((prev) => [
              adminUser,
              ...prev.filter((a) => a._id !== adminUser._id && a.email !== adminUser.email),
            ]);
            setActiveAdminTab("ADMINS");
            fetchAdminData();
          }}
        />

        {/* Section 4: Protected Reports Dispatch Ledger */}
        <DispatchLedgerSection
          currentUser={
            currentUser || {
              _id: "675000000000000000000001",
              fullName: "Sewa Odisha Chief Administrator",
              email: "admin@straycare.org",
              role: "ADMIN",
            }
          }
          reports={reports}
          totalReports={totalReports}
          page={reportPage}
          totalPages={reportTotalPages}
          loading={reportsLoading}
          cityFilter={reportCityFilter}
          statusFilter={reportStatusFilter}
          animalFilter={reportAnimalFilter}
          vaccinationFilter={reportVaccFilter}
          onCityFilterChange={(v) => {
            setReportCityFilter(v);
            setReportPage(1);
          }}
          onStatusFilterChange={(v) => {
            setReportStatusFilter(v);
            setReportPage(1);
          }}
          onAnimalFilterChange={(v) => {
            setReportAnimalFilter(v);
            setReportPage(1);
          }}
          onVaccinationFilterChange={(v) => {
            setReportVaccFilter(v);
            setReportPage(1);
          }}
          onPageChange={setReportPage}
          onResolveReport={handleResolveReport}
          onDeleteReport={handleDeleteReport}
          onQuickAdminLogin={handleQuickAdminLogin}
        />

        {/* Section 5: Admin Verification Queues, Admin Creator, Ad Manager & Telegram Bot Console */}
        <AdminConsoleSection
          currentUser={currentUser}
          activeAdminTab={activeAdminTab}
          onChangeAdminTab={setActiveAdminTab}
          highlightedApplicantId={highlightedApplicantId}
          pendingVolunteers={pendingVolunteers}
          pendingVets={pendingVets}
          adminUsers={adminUsers}
          adminAds={adminAds}
          telegramLogs={telegramLogs}
          defaultTelegramSecret={defaultTelegramSecret}
          onApproveVolunteer={handleApproveVolunteer}
          onRejectVolunteer={handleRejectVolunteer}
          onApproveVet={handleApproveVet}
          onRejectVet={handleRejectVet}
          onRefreshAdminData={async () => {
            await Promise.all([fetchAdminData(), fetchPublicAds()]);
          }}
          onAdminCreatedOrSwitched={(adm) => {
            setCurrentUser(adm);
            setAdminUsers((prev) => [
              adm,
              ...prev.filter((a) => a._id !== adm._id && a.email !== adm.email),
            ]);
            fetchAdminData();
          }}
        />
      </main>

      {/* Clean Quiet Footer */}
      <footer className="bg-white border-t border-stone-200 py-8">
        <div className="responsive-shell flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} Sewa StrayCare Odisha Foundation · Bhubaneswar &amp;
            Cuttack Municipal Animal Welfare Dispatch
          </p>
          <div className="flex items-center gap-4">
            <a href="#report-stray" className="hover:text-slate-900">
              Report Incident
            </a>
            <span aria-hidden="true">·</span>
            <a href="#join-network" className="hover:text-slate-900">
              KYC Registration
            </a>
            <span aria-hidden="true">·</span>
            <a href="#admin-console" className="hover:text-slate-900">
              Admin Console
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default App;
