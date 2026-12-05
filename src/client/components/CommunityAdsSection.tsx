import React from "react";
import { ExternalLink } from "lucide-react";
import { CampaignAd, SAMPLE_IMAGE_CAMP } from "../types";

interface CommunityAdsSectionProps {
  ads: CampaignAd[];
  cityFilter: "ALL" | "BHUBANESWAR" | "CUTTACK";
  typeFilter: "ALL" | "ANNOUNCEMENT" | "SPONSOR";
  onCityFilterChange: (city: "ALL" | "BHUBANESWAR" | "CUTTACK") => void;
  onTypeFilterChange: (type: "ALL" | "ANNOUNCEMENT" | "SPONSOR") => void;
}

export const CommunityAdsSection: React.FC<CommunityAdsSectionProps> = ({
  ads,
  cityFilter,
  typeFilter,
  onCityFilterChange,
  onTypeFilterChange,
}) => {
  return (
    <section id="community-feed" className="py-12 border-b border-stone-200 bg-stone-100/60">
      <div className="responsive-shell">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-amber-800 mb-1">
              Civic Notices &amp; Sponsor Drives · Live Feed
            </p>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Municipal Announcements &amp; Veterinary Sponsors
            </h2>
          </div>

          {/* Interactive segmented filter controls calling GET /api/ads?city=...&type=... */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter announcements by city"
              className="flex items-center gap-1 p-1 bg-stone-200/80 rounded-lg"
            >
              {(["ALL", "BHUBANESWAR", "CUTTACK"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onCityFilterChange(c)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    cityFilter === c
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {c === "ALL" ? "All Cities" : c === "BHUBANESWAR" ? "Bhubaneswar" : "Cuttack"}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Filter announcements by category"
              className="flex items-center gap-1 p-1 bg-stone-200/80 rounded-lg"
            >
              {(["ALL", "ANNOUNCEMENT", "SPONSOR"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onTypeFilterChange(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    typeFilter === t
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t === "ALL"
                    ? "All Notices"
                    : t === "ANNOUNCEMENT"
                    ? "Announcements"
                    : "Sponsors"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {ads.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No active announcements or sponsor campaigns match the selected filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onCityFilterChange("ALL");
                onTypeFilterChange("ALL");
              }}
              className="mt-3 px-4 py-2 text-xs font-semibold text-amber-800 hover:underline"
            >
              Reset Campaign Filters
            </button>
          </div>
        ) : (
          <div className="cards-triple-grid">
            {ads.map((ad) => (
              <article
                key={ad._id}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-stone-100 overflow-hidden">
                    <img
                      src={ad.image || SAMPLE_IMAGE_CAMP}
                      alt={ad.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    {/* Zero-pill unboxed metadata with typographic separators */}
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-amber-800">
                        {ad.type === "ANNOUNCEMENT" ? "Civic Announcement" : "Community Sponsor"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {ad.city === "ALL"
                          ? "Bhubaneswar & Cuttack"
                          : ad.city === "BHUBANESWAR"
                          ? "Bhubaneswar"
                          : "Cuttack"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(ad.startDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {ad.title}
                    </h3>
                    {ad.description && (
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {ad.description}
                      </p>
                    )}
                  </div>
                </div>

                {ad.linkUrl && (
                  <div className="px-5 pb-5 pt-2 border-t border-stone-100">
                    <a
                      href={ad.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 hover:text-amber-800 transition-colors"
                    >
                      <span>View Official Notice</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
