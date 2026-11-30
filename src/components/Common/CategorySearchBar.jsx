"use client";

import SearchBox from "@/components/Search/SearchBox";

export default function CategorySearchBar({
  placeholder = "Search for Healthcare Products",
  className = ""
}) {
  return (
    <div className={`w-full max-w-3xl mx-auto my-3 sm:my-5 ${className}`}>
      <SearchBox
        variant="category"
        placeholder={placeholder}
        placeholderKeywords={[
          "Search for Healthcare Products",
          "Search medicines or substitutes",
          "Dolo 650",
          "Paracetamol",
          "Vitamins & Supplements"
        ]}
        showSearchButton={true}
      />
    </div>
  );
}
