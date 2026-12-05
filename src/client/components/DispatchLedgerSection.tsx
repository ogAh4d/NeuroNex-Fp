import React from "react";
import { CheckCircle, Trash2, Lock } from "lucide-react";
import { AuthUser, StrayReport, SAMPLE_IMAGE_HERO } from "../types";

interface DispatchLedgerSectionProps {
  currentUser: AuthUser | null;
  reports: StrayReport[];
  totalReports: number;
  page: number;
  totalPages: number;
  loading: boolean;
  cityFilter: string;
  statusFilter: string;
  animalFilter: string;
  vaccinationFilter: string;
  onCityFilterChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
  onAnimalFilterChange: (val: string) => void;
  onVaccinationFilterChange: (val: string) => void;
  onPageChange: (nextPage: number) => void;
  onResolveReport: (id: string) => void;
  onDeleteReport: (id: string) => void;
  onQuickAdminLogin: () => void;
}

export const DispatchLedgerSection: React.FC<DispatchLedgerSectionProps> = ({
  currentUser,
  reports,
  totalReports,
  page,
  totalPages,
  loading,
  cityFilter,
  statusFilter,
  animalFilter,
  vaccinationFilter,
  onCityFilterChange,
  onStatusFilterChange,
  onAnimalFilterChange,
  onVaccinationFilterChange,
  onPageChange,
  onResolveReport,
  onDeleteReport,
  onQuickAdminLogin,
}) => {
  return (
    <section id="dispatch-ledger" className="py-12 border-b border-stone-200 bg-stone-50">
      <div className="responsive-shell">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-amber-800 mb-1">
              Protected Field Operations · GET /api/reports
            </p>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Twin-City Rescue &amp; Vaccination Dispatch Ledger
            </h2>
          </div>

          {currentUser && (
            <div className="text-xs text-slate-600 font-mono tabular-nums">
              Showing {reports.length} of {totalReports} total incidents · Page {page} of{" "}
              {Math.max(totalPages, 1)}
            </div>
          )}
        </div>

        {!currentUser ? (
          <div className="bg-white border border-stone-200 rounded-xl p-8 text-center max-w-2xl mx-auto">
            <Lock className="w-8 h-8 text-amber-700 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">
              Responder Authentication Required for Dispatch Ledger
            </h3>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              The <code className="font-mono text-xs">GET /api/reports</code> route is protected by{" "}
              <code className="font-mono text-xs">protectRoute</code> middleware for verified
              Volunteers, Veterinarians, and Administrators.
            </p>
            <button
              type="button"
              onClick={onQuickAdminLogin}
              className="px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              One-Click Sign In as Hardcoded Admin
            </button>
          </div>
        ) : (
          <>
            {/* Filter Toolbar */}
            <div className="bg-white border border-stone-200 rounded-xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label
                  htmlFor="filter-city"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  City Filter
                </label>
                <select
                  id="filter-city"
                  value={cityFilter}
                  onChange={(e) => onCityFilterChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-slate-900"
                >
                  <option value="">All Cities (Bhubaneswar &amp; Cuttack)</option>
                  <option value="BHUBANESWAR">Bhubaneswar</option>
                  <option value="CUTTACK">Cuttack</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-status"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Dispatch Status
                </label>
                <select
                  id="filter-status"
                  value={statusFilter}
                  onChange={(e) => onStatusFilterChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-slate-900"
                >
                  <option value="">All Statuses</option>
                  <option value="REPORTED">Reported (Active)</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-animal"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Animal Type
                </label>
                <select
                  id="filter-animal"
                  value={animalFilter}
                  onChange={(e) => onAnimalFilterChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-slate-900"
                >
                  <option value="">All Animals</option>
                  <option value="DOG">Dog</option>
                  <option value="COW">Cow / Cattle</option>
                  <option value="CAT">Cat</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-vacc"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Vaccination Status
                </label>
                <select
                  id="filter-vacc"
                  value={vaccinationFilter}
                  onChange={(e) => onVaccinationFilterChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-300 rounded-lg text-slate-900"
                >
                  <option value="">All Vaccination States</option>
                  <option value="UNVACCINATED">Unvaccinated</option>
                  <option value="VACCINATED">Vaccinated</option>
                  <option value="UNKNOWN">Unknown</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    onCityFilterChange("");
                    onStatusFilterChange("");
                    onAnimalFilterChange("");
                    onVaccinationFilterChange("");
                  }}
                  className="w-full px-3 py-2 text-xs font-semibold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Reset Ledger Filters
                </button>
              </div>
            </div>

            {loading ? (
              <div className="bg-white border border-stone-200 rounded-xl p-8 text-center text-sm text-slate-500">
                Loading dispatch reports...
              </div>
            ) : reports.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-xl p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No stray incident reports match the current filter criteria.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => (
                  <article
                    key={report._id}
                    className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col md:flex-row items-start justify-between gap-5"
                  >
                    <div className="flex flex-col sm:flex-row items-start gap-4 flex-1">
                      <img
                        src={report.image || SAMPLE_IMAGE_HERO}
                        alt={`${report.animalType} incident in ${report.city}`}
                        referrerPolicy="no-referrer"
                        className="w-full sm:w-32 h-24 rounded-lg object-cover bg-stone-100 shrink-0"
                      />
                      <div className="space-y-1.5 flex-1">
                        {/* Unboxed metadata line with typographic separators */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-slate-900">{report.city}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-amber-800">
                            {report.animalType} (Count:{" "}
                            <span className="font-mono tabular-nums">{report.animalCount}</span>)
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Vaccination: {report.vaccinationStatus}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              report.status === "RESOLVED"
                                ? "text-emerald-700"
                                : "text-amber-700"
                            }`}
                          >
                            Status: {report.status}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900">
                          {report.localAddress}
                          {report.landmark ? ` (${report.landmark})` : ""}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed">
                          {report.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1 font-mono tabular-nums">
                          <span>
                            Logged:{" "}
                            {new Date(report.createdAt).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                          {report.location?.coordinates && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                GPS: {report.location.coordinates[1].toFixed(4)}°N,{" "}
                                {report.location.coordinates[0].toFixed(4)}°E
                              </span>
                            </>
                          )}
                          {report.reporterContact && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Contact: {report.reporterContact}</span>
                            </>
                          )}
                          {report.resolvedAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-700">
                                Resolved:{" "}
                                {new Date(report.resolvedAt).toLocaleTimeString("en-IN", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Admin-only actions: PATCH /api/admin/reports/:id/resolve & DELETE /api/admin/reports/:id */}
                    {currentUser.role === "ADMIN" && (
                      <div className="flex sm:flex-row md:flex-col items-stretch gap-2 shrink-0 w-full md:w-auto">
                        {report.status !== "RESOLVED" && (
                          <button
                            type="button"
                            onClick={() => onResolveReport(report._id)}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Resolve Report</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteReport(report._id)}
                          aria-label={`Delete report at ${report.localAddress}`}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Report</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                  className="px-4 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg disabled:opacity-50"
                >
                  Previous Page
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                  className="px-4 py-2 text-xs font-semibold bg-white border border-stone-300 rounded-lg disabled:opacity-50"
                >
                  Next Page
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
