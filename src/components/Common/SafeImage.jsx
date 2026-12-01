"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

export default function SafeImage({ src, alt = "", className = "", fallbackClassName = "" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className={`flex size-full flex-col items-center justify-center gap-1 bg-slate-100 px-2 text-center text-slate-400 ${fallbackClassName}`}><ImageOff size={18}/><span className="text-[10px] font-semibold">Image unavailable</span></span>;
  return <img src={src} alt={alt} onError={() => setFailed(true)} className={className}/>;
}
