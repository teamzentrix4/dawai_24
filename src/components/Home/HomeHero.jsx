"use client";

import SearchBox from "@/components/Search/SearchBox";

export default function HomeHero({ content }) {
  if (!content) return null;
  const badges = (content.body || "").split("\n").filter(Boolean);

  return (
    <section data-slot="hero-section" className="relative w-full">
      <div className="relative bg-[linear-gradient(274deg,#4762CB_-8.35%,#253C94_86.89%)] max-md:overflow-hidden md:h-75">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden max-md:hidden">
          <div className="container-x relative h-full">
            <div className="absolute -left-50 -top-55 size-105 overflow-hidden opacity-50">
              <img
                alt=""
                src="/img/prx-blue-transparent.webp"
                className="h-full w-full object-contain brightness-0 invert"
              />
            </div>
          </div>
        </div>

        <div className="container-x relative max-md:py-8 md:h-full">
          <div className="relative flex max-w-3xl flex-col text-white md:h-full md:justify-center">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">
              {content.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {badges.map((label) => (
                <div key={label} className="flex w-fit items-center gap-2 rounded-full bg-white px-3.5 py-1.5 shadow-xs">
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#24a148] text-sm font-black text-white">
                    ✓
                  </span>
                  <p className="text-xs font-semibold text-[#171725] sm:text-[13px]">{label}</p>
                </div>
              ))}
            </div>

            {/* Hero Search Bar with Live Suggestions */}
            <div id="hero-search" className="mt-6 w-full md:w-[90%] lg:w-[85%] xl:w-[80%] max-w-xl relative z-40">
              <SearchBox
                variant="banner"
                placeholder="Search your Medicines"
                inputClassName="h-11 sm:h-12 w-full rounded-lg border border-[#E2E8F0] bg-white px-4 pl-10 sm:pl-11 pr-10 text-xs sm:text-sm text-[#171725] outline-none transition-all placeholder:text-transparent focus:border-[#FF6B5A] focus:ring-2 focus:ring-[#FF6B5A]/20 shadow-md [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
              />
            </div>

          </div>

          <div className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-[min(42vw,440px)] max-w-[440px] overflow-hidden md:block">
            <img alt={content.title} src={content.imageUrl} className="h-full w-full object-contain object-bottom" />
          </div>
        </div>
      </div>
    </section>
  );
}
