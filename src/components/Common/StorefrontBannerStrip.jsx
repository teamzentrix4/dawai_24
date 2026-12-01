"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function StorefrontBannerStrip({ banners = [], className = "" }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState({});

  useEffect(() => {
    if (banners.length < 2) return;
    const timer = setInterval(() => setIndex(value => (value + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (!banners.length) return null;
  const banner = banners[index] || banners[0];
  const imageFailed = failed[banner.id];

  return <section className={`container-x py-3 sm:py-4 ${className}`} aria-label="Website banner">
    <Link href={banner.linkUrl || "/medicines"} className="group relative block aspect-[2.8/1] min-h-32 overflow-hidden rounded-2xl bg-gradient-to-r from-[#243b83] to-[#526bd0] shadow-sm sm:aspect-[4.5/1]">
      {!imageFailed && <img src={banner.imageUrl} alt={banner.title} onError={() => setFailed(current => ({ ...current, [banner.id]: true }))} className="size-full object-cover transition duration-500 group-hover:scale-[1.01]"/>}
      {imageFailed && <div className="absolute inset-0 grid place-items-center px-8 text-center"><div><p className="text-2xl font-black text-white sm:text-3xl">{banner.title}</p><p className="mt-2 text-sm font-semibold text-white/80">Explore Dawai24</p></div></div>}
      <span className="sr-only">{banner.title}</span>
    </Link>
    {banners.length > 1 && <div className="mt-2 flex justify-center gap-1.5">{banners.map((item, itemIndex) => <button key={item.id} type="button" onClick={() => setIndex(itemIndex)} aria-label={`Show ${item.title}`} className={`h-2 rounded-full transition ${itemIndex === index ? "w-6 bg-slate-700" : "w-2 bg-slate-300"}`}/>)}</div>}
  </section>;
}
