"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

/**
 * Highlights matching query terms
 */
function HighlightMatch({ text = "", query = "" }) {
  if (!text) return null;
  const trimmed = query.trim();
  if (!trimmed) return <span>{text}</span>;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <strong key={i} className="text-[#171725] font-semibold">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

export default function MedicineSearchDropdown({
  query = "",
  suggestions = [],
  topTags = [],
  results = [],
  isOpen = false,
  loading = false,
  hasSearched = false,
  selectedIndex = -1,
  onClose,
  onSelectResult,
  onSelectTag,
  className = ""
}) {
  const router = useRouter();
  const [showAllTags, setShowAllTags] = useState(false);

  if (!isOpen || !query || !query.trim()) {
    return null;
  }

  const displayedTags = showAllTags ? topTags : topTags.slice(0, 3);

  const handleCardClick = (item) => {
    onClose?.();
    router.push(`/products/${item.slug}`);
  };

  return (
    <div
      role="listbox"
      aria-label="Search suggestions"
      className={`absolute left-0 right-0 top-[calc(100%+8px)] z-50 bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.15)] border border-[#E2E8F0] overflow-hidden text-left max-h-[580px] overflow-y-auto overscroll-contain animate-in fade-in duration-150 ${className}`}
    >
      {/* 1. Loading state */}
      {loading && results.length === 0 && (
        <div className="flex items-center gap-3 px-6 py-6 text-sm text-[#64748B]">
          <div className="size-4 rounded-full border-2 border-[#FF6B5A] border-t-transparent animate-spin" />
          <span>Searching medicines and substitutes...</span>
        </div>
      )}

      {/* 2. No results state */}
      {!loading && hasSearched && results.length === 0 && (
        <div className="px-6 py-8 text-center">
          <div className="size-12 rounded-full bg-[#F8FAFC] flex items-center justify-center mx-auto mb-3 text-[#94A3B8]">
            <Search size={22} />
          </div>
          <p className="text-sm font-bold text-[#1E293B]">No medicines found</p>
          <p className="text-xs text-[#64748B] mt-1 max-w-sm mx-auto">
            We couldn&apos;t find any medicines or substitutes matching &ldquo;{query}&rdquo;. Check spelling or try a brand or salt name.
          </p>
        </div>
      )}

      {/* 3. Top Medicine Tags / Pills (Matches 'Febuget', 'Fenofibrate', 'Ferric', 'See All') */}
      {topTags.length > 0 && (
        <div className="px-5 pt-3 pb-2 border-b border-[#F1F5F9]">
          <div className="flex flex-col gap-1">
            {displayedTags.map((tag, idx) => (
              <button
                key={tag + idx}
                type="button"
                onClick={() => onSelectTag?.(tag)}
                className="text-left text-[13px] text-[#475569] hover:text-[#171725] hover:underline cursor-pointer py-1 transition-colors"
              >
                <HighlightMatch text={tag} query={query} />
              </button>
            ))}

            {topTags.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllTags(!showAllTags)}
                className="text-center text-xs font-semibold text-[#FF6B5A] hover:underline cursor-pointer pt-1.5 transition-colors"
              >
                {showAllTags ? "See Less" : "See All"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4. Split Header: 'You Searched' | 'Top Substitute' */}
      {results.length > 0 && (
        <div className="sticky top-0 z-10 mx-4 mt-3 flex h-8.5 items-center justify-between rounded-md bg-[#F8FAFC] px-4 text-center border border-[#EDF2F7] shadow-xs">
          <div className="flex-1 text-xs font-semibold text-[#475569]">
            You Searched
          </div>
          <div className="h-4 w-px bg-[#CBD5E1] flex-none" />
          <div className="flex-1 text-xs font-bold text-[#2E7D32]">
            Top Substitute
          </div>
        </div>
      )}

      {/* 5. Product Comparison Cards matching PlatinumRx */}
      {results.length > 0 && (
        <div className="p-4 flex flex-col gap-3">
          {results.map((pair, idx) => {
            const master = pair.masterItemData;
            const sub = pair.substituteItemData;
            const isSingle = !pair.hasSubstitute || master.id === sub.id;

            return (
              <div
                key={pair.id + idx}
                className="rounded-2xl bg-[#E8F5E9]/60 border border-[#C8E6C9] overflow-hidden p-2 transition-all hover:border-[#81C784]"
              >
                {/* Salt / Composition Banner Header */}
                <div className="text-center py-1 text-xs font-semibold text-[#1B5E20]">
                  {pair.saltHeader}
                </div>

                {isSingle ? (
                  /* Single Card (When viewing a single product or pure substitute) */
                  <div
                    onClick={() => handleCardClick(sub)}
                    className="cursor-pointer rounded-xl border-2 border-[#2E7D32] bg-white p-3 hover:shadow-md transition-shadow flex items-center gap-3 relative"
                  >
                    {/* Medicine Thumbnail */}
                    <div className="size-14 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-1 shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={sub.imageUrl || "/img/medicine-placeholder.webp"}
                        alt={sub.displayName}
                        className="size-full object-contain"
                        onError={(e) => {
                          e.currentTarget.src = "/img/medicine-placeholder.webp";
                        }}
                      />
                    </div>

                    {/* Medicine Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs sm:text-[13px] font-bold text-[#171725] truncate">
                        <HighlightMatch text={sub.displayName} query={query} />
                      </h4>
                      <p className="text-[11px] font-semibold text-[#3B82F6] truncate mt-0.5">
                        {sub.manufacturerName}
                      </p>
                      <p className="text-[10px] text-[#64748B] mt-0.5">
                        {sub.packInfo}
                      </p>

                      {/* Pricing row */}
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-[#171725]">
                          ₹{sub.price}
                        </span>
                        {sub.mrp > sub.price && (
                          <span className="text-[11px] text-[#94A3B8] line-through">
                            ₹{sub.mrp}
                          </span>
                        )}
                        {sub.discountPercentage > 0 && (
                          <span className="text-[10px] font-bold text-[#2E7D32]">
                            {sub.discountPercentage}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Two-Column Comparison: 'You Searched' vs 'Top Substitute' */
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {/* Left: You Searched */}
                    <div
                      onClick={() => handleCardClick(master)}
                      className="cursor-pointer rounded-xl border border-[#E2E8F0] bg-white p-2.5 flex flex-col justify-between hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-start gap-2">
                        <div className="size-11 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                          <img
                            src={master.imageUrl || "/img/medicine-placeholder.webp"}
                            alt={master.displayName}
                            className="size-full object-contain"
                            onError={(e) => {
                              e.currentTarget.src = "/img/medicine-placeholder.webp";
                            }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[11px] font-bold text-[#171725] line-clamp-2">
                            <HighlightMatch text={master.displayName} query={query} />
                          </h4>
                          <p className="text-[10px] font-semibold text-[#3B82F6] truncate mt-0.5">
                            {master.manufacturerName}
                          </p>
                          <p className="text-[9px] text-[#64748B] mt-0.5 truncate">
                            {master.packInfo}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 text-left">
                        <span className="text-[10px] text-[#64748B] font-medium mr-1">
                          MRP
                        </span>
                        <span className="text-xs font-bold text-[#171725]">
                          ₹{master.mrp}
                        </span>
                      </div>
                    </div>

                    {/* Right: Top Substitute (With green border and 'Save XX%' pill) */}
                    <div
                      onClick={() => handleCardClick(sub)}
                      className="cursor-pointer rounded-xl border-2 border-[#2E7D32] bg-white p-2.5 flex flex-col justify-between relative hover:shadow-sm transition-shadow"
                    >
                      {/* Save % Pill */}
                      {sub.savePercentage > 0 && (
                        <div className="absolute -top-2.5 right-2 bg-[#2E7D32] text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs uppercase tracking-wide">
                          Save {sub.savePercentage}%
                        </div>
                      )}

                      <div className="flex items-start gap-2">
                        <div className="size-11 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                          <img
                            src={sub.imageUrl || "/img/medicine-placeholder.webp"}
                            alt={sub.displayName}
                            className="size-full object-contain"
                            onError={(e) => {
                              e.currentTarget.src = "/img/medicine-placeholder.webp";
                            }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[11px] font-bold text-[#171725] line-clamp-2">
                            <HighlightMatch text={sub.displayName} query={query} />
                          </h4>
                          <p className="text-[10px] font-semibold text-[#3B82F6] truncate mt-0.5">
                            {sub.manufacturerName}
                          </p>
                          <p className="text-[9px] text-[#64748B] mt-0.5 truncate">
                            {sub.packInfo}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[#171725]">
                          ₹{sub.price}
                        </span>
                        {sub.mrp > sub.price && (
                          <span className="text-[10px] text-[#94A3B8] line-through">
                            ₹{sub.mrp}
                          </span>
                        )}
                        {sub.discountPercentage > 0 && (
                          <span className="text-[9px] font-bold text-[#2E7D32]">
                            {sub.discountPercentage}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
