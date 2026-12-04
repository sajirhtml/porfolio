"use client";
import { useEffect, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-3">
      <a href={`mailto:${email}`} className="wrap-anywhere text-center font-display text-2xl underline decoration-1 underline-offset-4 md:text-3xl">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="small-caps rounded-full border border-ink px-3 py-1.5 hover:bg-ink hover:text-paper"
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
      </button>
    </span>
  );
}
