"use client";

import { useEffect, useRef, useState } from "react";
import { locales, localeNames } from "@/lib/i18n";
import { useLocale } from "@/components/LocaleProvider";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        aria-label="Change language"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-on-surface-variant/80 hover:text-foreground transition-colors p-1.5"
      >
        <span className="material-symbols-outlined text-[20px]">
          language
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-36 bg-surface-container-low border border-surface-variant rounded-lg shadow-lg overflow-hidden py-1 z-50">
          {locales.map((l) => (
            <button
              key={l}
              onClick={() => {
                setLocale(l);
                setOpen(false);
              }}
              className={
                "w-full text-left px-3 py-2 text-sm transition-colors " +
                (l === locale
                  ? "text-primary-container font-medium"
                  : "text-on-surface-variant hover:text-foreground hover:bg-surface-container-high")
              }
            >
              {localeNames[l]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
