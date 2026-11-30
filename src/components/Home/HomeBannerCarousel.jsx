"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";

export default function HomeBannerCarousel({ slides = [] }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  // Group banners into pairs of TWO banners per slide
  const slidePairs = useMemo(() => {
    if (!slides || slides.length === 0) return [];
    
    // If only 1 banner exists, duplicate it so there's always a pair
    if (slides.length === 1) {
      return [[slides[0], slides[0]]];
    }

    const pairs = [];
    for (let i = 0; i < slides.length; i += 2) {
      if (i + 1 < slides.length) {
        pairs.push([slides[i], slides[i + 1]]);
      } else {
        // Odd number of banners: pair the last banner with the first banner
        pairs.push([slides[i], slides[0]]);
      }
    }
    return pairs;
  }, [slides]);

  const totalSlides = slidePairs.length;

  // Auto sliding every 2000ms (2 seconds)
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % totalSlides);
    }, 2000);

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
                {/* Banner 1 of Pair */}
                <div className="w-full sm:w-1/2 flex-1">
                  <Link
                    href={pair[0].linkUrl || "/medicines"}
                    className="group relative block w-full aspect-[2.4/1] sm:aspect-[2.35/1] md:aspect-[2.45/1] overflow-hidden rounded-[16px] sm:rounded-[20px] bg-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow duration-300"
                  >
                    <img
                      src={pair[0].imageUrl}
                      alt={pair[0].title || "Promotional Banner"}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                      loading={pIdx === 0 ? "eager" : "lazy"}
                    />
                  </Link>
                </div>

                {/* Banner 2 of Pair */}
                <div className="w-full sm:w-1/2 flex-1">
                  <Link
                    href={pair[1].linkUrl || "/medicines"}
                    className="group relative block w-full aspect-[2.4/1] sm:aspect-[2.35/1] md:aspect-[2.45/1] overflow-hidden rounded-[16px] sm:rounded-[20px] bg-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] transition-shadow duration-300"
                  >
                    <img
                      src={pair[1].imageUrl}
                      alt={pair[1].title || "Promotional Banner"}
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                      loading={pIdx === 0 ? "eager" : "lazy"}
                    />
                  </Link>
                </div>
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
