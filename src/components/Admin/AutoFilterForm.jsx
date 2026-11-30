"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";

export default function AutoFilterForm({ action, className, children }) {
  const router = useRouter();
  const formRef = useRef(null);
  const timerRef = useRef(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function applyFilters() {
    clearTimeout(timerRef.current);
    const form = formRef.current;
    if (!form) return;

    const params = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      const normalized = String(value).trim();
      if (normalized) params.set(name, normalized);
    }
    params.delete("page");
    const destination = params.size ? `${action}?${params}` : action;
    startTransition(() => router.replace(destination, { scroll: false }));
  }

  function handleChange(event) {
    clearTimeout(timerRef.current);
    if (event.target instanceof HTMLSelectElement) {
      applyFilters();
      return;
    }
    timerRef.current = setTimeout(applyFilters, 350);
  }

  return <form
    ref={formRef}
    action={action}
    method="get"
    onChange={handleChange}
    onSubmit={event => {
      event.preventDefault();
      applyFilters();
    }}
    className={className}
    aria-busy={pending}
  >
    {children}
    <span role="status" className="sr-only">{pending ? "Updating results" : ""}</span>
  </form>;
}
