"use client";

import { useMemo, useState, type Dispatch, type SetStateAction } from "react";

const REGION_OPTIONS = [
  "Africa", "Asia", "Europe", "North America", "South America", "Oceania", "Antarctica",
  "Central Asia", "East Asia", "South Asia", "Southeast Asia", "West Asia",
  "Middle East", "North Africa", "West Africa", "East Africa", "Central Africa",
  "Southern Africa", "Sub-Saharan Africa", "Western Europe", "Eastern Europe",
  "Northern Europe", "Southern Europe", "Central Europe", "Balkans", "Baltic States",
  "Nordic Countries", "Scandinavia", "Benelux", "Caucasus", "Central America",
  "Caribbean", "Latin America", "Gulf Region", "Levant", "Maghreb",
  "Indian Subcontinent", "Arabian Peninsula", "Pacific Islands", "Melanesia",
  "Micronesia", "Polynesia",
];

type Props = {
  regions: string[];
  setRegions: Dispatch<SetStateAction<string[]>>;
};

export default function RegionsSelector({ regions, setRegions }: Props) {
  const [search, setSearch] = useState("");

  const filteredRegions = useMemo(
    () => REGION_OPTIONS.filter((region) =>
      region.toLowerCase().includes(search.trim().toLowerCase())
    ),
    [search]
  );

  function toggleRegion(region: string) {
    setRegions((current) =>
      current.includes(region)
        ? current.filter((item) => item !== region)
        : [...current, region]
    );
  }

  return (
    <section className="rounded-2xl border border-[#e2e9dd] bg-white p-5">
      <h2 className="mb-2 font-serif text-xl font-bold text-[#354b39]">Article Regions</h2>
      <p className="mb-4 text-xs text-[#899487]">Select one or more regions related to this article.</p>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search regions..."
        className="mb-4 w-full rounded-xl border border-[#e2e9dd] px-4 py-3 text-sm text-[#354b39] outline-none focus:border-[#6f9a86]"
      />
      {regions.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {regions.map((region) => (
            <span key={region} className="flex items-center gap-2 rounded-full border border-[#dce8df] bg-[#edf4ef] px-3 py-2 text-xs font-medium text-[#365c48]">
              {region}
              <button type="button" onClick={() => toggleRegion(region)} aria-label={`Remove ${region}`} className="font-bold text-[#718678] hover:text-red-600">×</button>
            </span>
          ))}
        </div>
      )}
      <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-[#edf0e9] p-3 sm:grid-cols-2">
        {filteredRegions.map((region) => (
          <label key={region} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm text-[#526750] hover:bg-[#f3f6ef]">
            <input type="checkbox" checked={regions.includes(region)} onChange={() => toggleRegion(region)} className="h-4 w-4 accent-[#3f6b5a]" />
            {region}
          </label>
        ))}
        {filteredRegions.length === 0 && <p className="col-span-full py-3 text-center text-sm text-[#899487]">No matching regions found.</p>}
      </div>
      <p className="mt-3 text-xs text-[#9aa398]">{regions.length} regions selected</p>
    </section>
  );
}