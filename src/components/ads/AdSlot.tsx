"use client";

import { useEffect, useState } from "react";

type Placement =
  | "home-slim"
  | "home-dark"
  | "article-inline"
  | "article-top"
  | "article-middle"
  | "article-bottom"
  | "sidebar";

type Ad = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
};

export default function AdSlot({ placement }: { placement: Placement }) {
  const [ad, setAd] = useState<Ad | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAd() {
      try {
        const response = await fetch(
          `/api/ads?placement=${encodeURIComponent(placement)}`,
          { cache: "no-store" }
        );

        if (!response.ok) return;

        const data = await response.json();

        if (active && data.success && Array.isArray(data.ads) && data.ads.length) {
          setAd(data.ads[0]);
        }
      } catch {
        // Keep the article usable if an ad cannot load.
      }
    }

    void loadAd();

    return () => {
      active = false;
    };
  }, [placement]);

  if (!ad) return null;

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`relative my-6 w-full ${placement === "sidebar" ? "max-w-[200px] ml-auto mr-0" : "mx-auto max-w-5xl"} overflow-hidden rounded-[18px] border border-[#e4e9e2] bg-[#fbfcf9] shadow-[0_12px_40px_rgba(31,61,52,0.07)]`}
    >
      <div className="h-[3px] w-full bg-gradient-to-r from-[#6f9a86] via-[#e8b88a] to-[#3f6b5a]" />

      <div className={placement === "sidebar" ? "grid grid-cols-1" : "grid grid-cols-1 sm:grid-cols-[minmax(190px,0.8fr)_1.2fr]"}>
        <div className={placement === "sidebar" ? "bg-[#eaf2ec]" : "relative overflow-hidden bg-[#eaf2ec] min-h-[190px] sm:min-h-[230px]"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ad.imageUrl}
            alt=""
            loading="lazy"
            className={placement === "sidebar" ? "block h-auto w-full object-contain" : "absolute inset-0 h-full w-full object-cover"}
          />
        </div>

        <div className={`flex flex-col justify-center ${placement === "sidebar" ? "px-3 py-3" : "px-6 py-7 sm:px-9 sm:py-9"}`}>
          <div className={`flex items-center gap-2 ${placement === "sidebar" ? "mb-2" : "mb-4"}`}>
            <span className="h-px w-6 bg-[#b9825a]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8b765f]">
              Sponsored · Advertisement
            </span>
          </div>

          <h3 className={`max-w-xl font-serif font-semibold leading-tight text-[#1f3d34] ${placement === "sidebar" ? "text-[16px]" : "text-2xl sm:text-[28px]"}`}>
            {ad.title}
          </h3>

          {ad.description && (
            <p className={`max-w-xl text-sm leading-6 text-[#68766e] ${placement === "sidebar" ? "mt-2 line-clamp-3 text-xs" : "mt-3"}`}>
              {ad.description}
            </p>
          )}

          <div className={placement === "sidebar" ? "mt-3" : "mt-6"}>
            <a
              href={ad.destinationUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className={`inline-flex items-center justify-center rounded-full bg-[#1f3d34] font-semibold tracking-wide text-white transition hover:bg-[#3f6b5a] ${placement === "sidebar" ? "min-h-9 px-4 py-2 text-[11px]" : "min-h-11 px-6 py-3 text-xs"}`}
            >
              Learn More
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}



