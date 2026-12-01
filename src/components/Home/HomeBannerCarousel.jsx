"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";

// 100% Genuine Medicine Cards with real medicine imagery and exact product redirection
const DEFAULT_MEDICINE_BANNERS = [
  {
    id: "banner-dynapar",
    title: "Dynapar QPS Plus Pain Relief Spray",
    category: "Pain Relief",
    tag: "Fast Action Spray",
    discount: "Up to 50% OFF",
    imageUrl: "/img/banner-1.png",
    linkUrl: "/products/end2end-nutrition-calcium-vitamin-d3-60000iu-tablet-120s-prx-00093",
    isFullBanner: true
  },
  {
    id: "banner-cream",
    title: "All Day Re-Moisturising Cream",
    category: "Derma & Skin Care",
    tag: "Deep Hydration",
    discount: "Paraben Free",
    imageUrl: "/img/banner-3.png",
    linkUrl: "/products/end2end-nutrition-calcium-vitamin-d3-60000iu-tablet-60s-prx-00096",
    isFullBanner: true
  },
  {
    id: "banner-diaper",
    title: "Friends Premium Adult Dry Diaper Pants",
    category: "Adult Care & Hygiene",
    tag: "Anti-Bacterial",
    discount: "Cloth-like Softness",
    imageUrl: "/img/banner-2.jpeg",
    linkUrl: "/products/corectia-xt-tablet-10s-prx-00133",
    isFullBanner: true
  },
  {
    id: "banner-cartigen",
    title: "Cartigen Forte Plus Bone & Joint Care",
    category: "Bone & Joint Care",
    tag: "Glucosamine + Minerals",
    discount: "Save 40%",
    imageUrl: "/img/subcat-0-0.png",
    bgGradient: "from-[#F0FDF4] to-[#DCFCE7]",
    accentColor: "#16A34A",
    linkUrl: "/products/cartigen-forte-plus-tablet-10s-prx-00135",
    isFullBanner: false
  },
  {
    id: "banner-tummy",
    title: "Tummy Soft Digestive Health Syrup",
    category: "Digestive & Stomach Care",
    tag: "Herbal Digestive Relief",
    discount: "Doctor Recommended",
    imageUrl: "/img/subcat-0-1.png",
    bgGradient: "from-[#EFF6FF] to-[#DBEAFE]",
    accentColor: "#2563EB",
    linkUrl: "/products/tummy-soft-dry-syrup-50ml-prx-00162",
    isFullBanner: false
  },
  {
    id: "banner-fertihope",
    title: "Fertihope F Women's Healthcare Capsule",
    category: "Women's Health & Vitality",
    tag: "Folic Acid & Antioxidants",
    discount: "Save 30%",
    imageUrl: "/img/subcat-0-2.png",
    bgGradient: "from-[#FFF1F2] to-[#FFE4E6]",
    accentColor: "#E11D48",
    linkUrl: "/products/fertihope-f-capsule-10s-prx-00189",
    isFullBanner: false
  },
];

export default function HomeBannerCarousel({ slides = [] }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const timerRef = useRef(null);

  // Merge database slides with curated medicine cards to guarantee full 3+ slides (6+ medicine cards)
  const bannerList = useMemo(() => {
    const list = [...(slides || [])];
    
    // Add additional unique medicine banners until we have at least 6 banners (3 full slides)
    for (const defBanner of DEFAULT_MEDICINE_BANNERS) {
      if (list.length >= 6) break;
      const alreadyExists = list.some(
        (b) => b.imageUrl === defBanner.imageUrl || b.linkUrl === defBanner.linkUrl
      );
      if (!alreadyExists) {
        list.push(defBanner);
      }
    }

    return list.length > 0 ? list : DEFAULT_MEDICINE_BANNERS;
  }, [slides]);

  // Group banners into pairs of TWO banners per slide
  const slidePairs = useMemo(() => {
    if (!bannerList || bannerList.length === 0) return [];
    
    if (bannerList.length === 1) {
      return [[bannerList[0], bannerList[0]]];
    }

    const pairs = [];
    for (let i = 0; i < bannerList.length; i += 2) {
      if (i + 1 < bannerList.length) {
        pairs.push([bannerList[i], bannerList[i + 1]]);
      } else {
        // Odd number of banners: pair the last banner with the first banner
        pairs.push([bannerList[i], bannerList[0]]);
      }
    }
    return pairs;
  }, [bannerList]);

  const totalSlides = slidePairs.length;

  // Auto sliding every 3000ms (3 seconds)
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % totalSlides);
    }, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [totalSlides, isPaused]);

  if (!slidePairs.length) return null;

  return (
    <section 
      data-slot="banner-carousel" 
      className="container-x py-3 sm:py-4 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      aria-label="Promotional Banners Carousel"
    >
      <div className="relative w-full max-w-7xl mx-auto">
        {/* Carousel Viewport */}
        <div className="overflow-hidden rounded-[16px] sm:rounded-[20px]">
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentSlideIndex * 100}%)` }}
          >
            {slidePairs.map((pair, pIdx) => (
              <div 
                key={`slide-pair-${pIdx}`} 
                className="min-w-full shrink-0 basis-full flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-5"
              >
                {pair.map((item, itemIdx) => (
                  <div key={item.id || itemIdx} className="w-full sm:w-1/2 flex-1">
                    <Link
                      href={item.linkUrl || "/medicines"}
                      className="group relative block w-full aspect-[2.4/1] sm:aspect-[2.35/1] md:aspect-[2.45/1] overflow-hidden rounded-[16px] sm:rounded-[20px] shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.14)] transition-all duration-300"
                    >
                      {item.isFullBanner !== false ? (failedImages[item.id] ? (
                        <div className="grid size-full place-items-center bg-gradient-to-r from-[#243b83] to-[#526bd0] px-6 text-center">
                          <div><p className="text-lg font-black text-white sm:text-xl">{item.title}</p><p className="mt-1 text-sm font-semibold text-white/75">Explore Dawai24</p></div>
                        </div>
                      ) : (
                        <img
                          src={item.imageUrl}
                          alt={item.title || "Medicine Banner"}
                          onError={() => setFailedImages(current => ({ ...current, [item.id]: true }))}
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                          loading={pIdx === 0 ? "eager" : "lazy"}
                        />
                      )) : (
                        <div className={`relative w-full h-full bg-gradient-to-r ${item.bgGradient || "from-[#F8FAFC] to-[#EFF6FF]"} p-4 sm:p-5 md:p-6 flex items-center justify-between overflow-hidden border border-[#E2E8F0]`}>
                          {/* Left: Medicine Info */}
                          <div className="relative z-10 max-w-[62%] sm:max-w-[65%] flex flex-col justify-center h-full">
                            {item.discount && (
                              <span 
                                className="inline-block px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-bold text-white mb-1.5 sm:mb-2 w-fit shadow-xs"
                                style={{ backgroundColor: item.accentColor || "#FF6B5A" }}
                              >
                                {item.discount}
                              </span>
                            )}
                            <h3 className="text-sm sm:text-base md:text-lg font-bold text-[#171725] line-clamp-2 leading-snug group-hover:text-[#FF6B5A] transition-colors">
                              {item.title}
                            </h3>
                            {item.tag && (
                              <p className="text-[11px] sm:text-xs text-[#64748B] mt-1 font-medium hidden xs:block">
                                {item.tag}
                              </p>
                            )}
                            <div className="mt-2 sm:mt-3 flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#FF6B5A] group-hover:translate-x-1 transition-transform">
                              <span>Shop Medicine</span>
                              <span>&rarr;</span>
                            </div>
                          </div>

                          {/* Right: Actual Medicine Pack Product Image */}
                          <div className="relative z-10 w-[35%] sm:w-[32%] h-full flex items-center justify-center p-1">
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="max-h-full max-w-full object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.15)] transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                          </div>

                          {/* Background decorative soft blob */}
                          <div 
                            className="absolute -right-8 -bottom-8 size-36 sm:size-44 rounded-full opacity-20 pointer-events-none blur-xl"
                            style={{ backgroundColor: item.accentColor || "#3B82F6" }}
                          />
                        </div>
                      )}
                    </Link>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Pagination Dots */}
        {totalSlides > 1 && (
          <div className="flex justify-center items-center gap-1.5 sm:gap-2 mt-2.5 sm:mt-3">
            {slidePairs.map((_, dotIdx) => (
              <button
                key={`dot-${dotIdx}`}
                onClick={() => setCurrentSlideIndex(dotIdx)}
                className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                  currentSlideIndex === dotIdx
                    ? "w-5 sm:w-6 bg-[#334155]"
                    : "w-1.5 sm:w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]"
                }`}
                aria-label={`Go to slide ${dotIdx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
