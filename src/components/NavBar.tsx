"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const GITHUB_URL = "https://github.com/Samuel-Jordesson/pr-register";

export default function NavBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { dict } = useLocale();

  const links = [
    { href: "/", label: dict.nav.home },
    { href: "/documentacao", label: dict.nav.docs },
    { href: "/comandos", label: dict.nav.commands },
  ];

  return (
    <nav className="bg-background/60 backdrop-blur-md border-b border-outline-variant/30 sticky top-0 z-50">
      <div className="flex justify-between items-center px-6 md:px-10 h-16 w-full">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.png"
            alt="PR System"
            width={238}
            height={87}
            priority
            className="h-6 w-auto"
          />
        </Link>

        <div className="hidden md:flex items-center gap-8 text-body-4">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  active
                    ? "text-foreground transition-colors"
                    : "text-on-surface-variant/80 hover:text-foreground transition-colors"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="hidden sm:inline-flex text-on-surface-variant/80 hover:text-foreground transition-colors p-1.5"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 .5C5.73.5.98 5.24.98 11.52c0 4.94 3.2 9.13 7.65 10.61.56.1.76-.24.76-.54 0-.27-.01-1.16-.02-2.1-3.11.68-3.77-1.32-3.77-1.32-.51-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.71 2.6 1.21 3.24.93.1-.72.39-1.21.71-1.49-2.48-.28-5.1-1.24-5.1-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.12 5.52.4.35.76 1.03.76 2.08 0 1.5-.01 2.71-.01 3.08 0 .3.2.65.77.54A11.03 11.03 0 0 0 23.02 11.52C23.02 5.24 18.27.5 12 .5Z" />
            </svg>
          </a>
          <Link
            href="/comecar"
            className="hidden sm:inline-flex bg-primary-container text-on-primary-container text-sm font-medium px-4 py-1.5 rounded-md hover:opacity-90 transition-opacity"
          >
            {dict.nav.getStarted}
          </Link>
          <button
            aria-label={dict.nav.openMenu}
            className="md:hidden text-on-surface p-2"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="material-symbols-outlined">
              {open ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden flex flex-col gap-2 px-4 pb-4 border-t border-outline-variant">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-2 text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="py-2 text-on-surface-variant hover:text-on-surface transition-colors"
          >
            {dict.nav.github}
          </a>
        </div>
      )}
    </nav>
  );
}
