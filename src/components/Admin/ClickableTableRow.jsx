"use client";

import { useRouter } from "next/navigation";

export default function ClickableTableRow({ href, label, children, className = "" }) {
  const router = useRouter();
  const isInteractive = (target) => target instanceof Element && target.closest("a, button, input, select, textarea, label, form");

  function openDetails(event) {
    if (isInteractive(event.target)) return;
    router.push(href);
  }

  return <tr
    role="link"
    aria-label={label}
    tabIndex={0}
    onClick={openDetails}
    onKeyDown={event => {
      if (!isInteractive(event.target) && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        router.push(href);
      }
    }}
    className={`cursor-pointer outline-none transition hover:bg-violet-50/50 focus-visible:bg-violet-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7b2cbf] ${className}`}
  >
    {children}
  </tr>;
}
