"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";
import { useMedicineSearch } from "@/lib/useMedicineSearch";
import MedicineSearchDropdown from "./MedicineSearchDropdown";

const DEFAULT_PLACEHOLDERS = [
  "Search your Medicines",
  "Search for your medicine",
  "Affordable substitute",
  "Dolo 650",
  "Paracetamol"
];

export default function SearchBox({
  className = "",
  inputClassName = "",
  placeholder = "Search your Medicines",
  autoFocus = false,
  onSelect,
  variant = "banner", // "banner" | "category" | "header" | "compact"
  placeholderKeywords = DEFAULT_PLACEHOLDERS,
  showSearchButton = false
}) {
  const router = useRouter();
  const {
    query,
    setQuery,
    suggestions,
    topTags,
    results,
    loading,
    isOpen,
    setIsOpen,
    hasSearched,
    clear
  } = useMedicineSearch();

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  // Dynamic animated rotating placeholder
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (query.length > 0) return;

    const currentWord = placeholderKeywords[placeholderIndex % placeholderKeywords.length];
    const typingSpeed = isDeleting ? 35 : 75;
    const pauseBeforeDelete = 2000;

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentWord.length) {
          setDisplayText(currentWord.slice(0, displayText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), pauseBeforeDelete);
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(currentWord.slice(0, displayText.length - 1));
        } else {
          setIsDeleting(false);
          setPlaceholderIndex((prev) => (prev + 1) % placeholderKeywords.length);
        }
      }
    }, isDeleting && displayText.length === currentWord.length ? pauseBeforeDelete : typingSpeed);

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, placeholderIndex, placeholderKeywords, query]);

  useEffect(() => {
    setSelectedIndex(-1);
  }, [query, results]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [setIsOpen]);

  const executeSelection = (item) => {
    setIsOpen(false);
    if (!item) {
      if (query.trim()) {
        router.push(`/medicines?q=${encodeURIComponent(query.trim())}`);
      }
      return;
    }

    setQuery(item.displayName || item.name);
    if (onSelect) {
      onSelect(item);
    } else {
      router.push(`/products/${item.slug}`);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setSelectedIndex(-1);
      return;
    }

    if (!isOpen || results.length === 0) {
      if (e.key === "Enter" && query.trim()) {
        e.preventDefault();
        setIsOpen(false);
        router.push(`/medicines?q=${encodeURIComponent(query.trim())}`);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < results.length ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        const item = results[selectedIndex].substituteItemData || results[selectedIndex].masterItemData;
        executeSelection(item);
      } else if (query.trim()) {
        setIsOpen(false);
        router.push(`/medicines?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsOpen(false);
    router.push(`/medicines?q=${encodeURIComponent(query.trim())}`);
  };

  // Variant styling helpers
  const isCategoryBanner = variant === "category";
  const isHeaderNav = variant === "header";

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`relative flex items-center w-full transition-all ${
          isCategoryBanner
            ? "bg-white rounded-full shadow-[0_2px_12px_rgba(0,0,0,0.08)] border border-[#E2E8F0] p-1 sm:p-1.5"
            : ""
        }`}
      >
        <div className="relative flex items-center w-full">
          {/* Search Icon inside input field */}
          <div
            className={`absolute top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
              isCategoryBanner
                ? "left-3.5 sm:left-4 text-[#FF6B5A]"
                : "left-3.5 text-[#8E8E93]"
            }`}
          >
            <Search
              size={isCategoryBanner ? 18 : 16}
              strokeWidth={isCategoryBanner ? 2.5 : 2.2}
            />
          </div>

          <input
            ref={inputRef}
            type="search"
            autoFocus={autoFocus}
            data-testid="search-bar-input"
            className={
              inputClassName ||
              (isCategoryBanner
                ? "h-11 sm:h-12 w-full rounded-full bg-transparent pl-11 sm:pl-12 pr-24 text-xs sm:text-sm text-[#171725] outline-none placeholder:text-transparent [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                : isHeaderNav
                ? "h-10 w-full rounded-full border border-[#E2E8F0] bg-[#FAFBFD] pl-9 pr-9 text-xs sm:text-[13px] text-[#171725] outline-none transition-colors placeholder:text-transparent focus:border-[#FF6B5A] focus:bg-white shadow-2xs [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
                : "h-10 sm:h-11 w-full rounded-md border border-[#E2E8F0] bg-white px-4 pl-9 pr-9 text-xs sm:text-[13px] text-[#171725] outline-none transition-colors placeholder:text-transparent focus:border-[#FF6B5A] shadow-xs [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none")
            }
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (query.trim().length >= 1) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            aria-label="Search medicines"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />

          {/* Dynamic rotating placeholder overlay */}
          {!query && (
            <div
              onClick={() => inputRef.current?.focus()}
              className={`absolute pointer-events-none flex items-center text-[#8E8E93] select-none ${
                isCategoryBanner
                  ? "left-11 sm:left-12 text-xs sm:text-sm font-normal"
                  : "left-9 text-xs sm:text-[13px]"
              }`}
            >
              <span>{displayText}</span>
              <span className="inline-block w-[1.5px] h-3.5 bg-[#8E8E93] ml-0.5 animate-pulse" />
            </div>
          )}

          {/* Right Action: Clear or Spinner or Pill Search Button */}
          <div className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {loading ? (
              <div className="p-1 text-[#FF6B5A] animate-spin">
                <Loader2 size={16} />
              </div>
            ) : query ? (
              <button
                type="button"
                onClick={() => {
                  clear();
                  inputRef.current?.focus();
                }}
                className="text-[#8E8E93] hover:text-[#171725] p-1.5 rounded-full cursor-pointer transition-colors"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            ) : null}

            {(isCategoryBanner || showSearchButton) && (
              <button
                type="submit"
                className="px-5 sm:px-7 py-2 sm:py-2.5 rounded-full bg-[#FF6B5A] hover:bg-[#E85949] text-white text-xs sm:text-sm font-bold shadow-sm transition-transform active:scale-95 cursor-pointer"
              >
                Search
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Shared Live Comparison Suggestions Dropdown */}
      <MedicineSearchDropdown
        query={query}
        suggestions={suggestions}
        topTags={topTags}
        results={results}
        isOpen={isOpen}
        loading={loading}
        hasSearched={hasSearched}
        selectedIndex={selectedIndex}
        onClose={() => setIsOpen(false)}
        onSelectResult={(item) => executeSelection(item)}
        onSelectTag={(tag) => {
          setQuery(tag);
          inputRef.current?.focus();
        }}
      />
    </div>
  );
}
