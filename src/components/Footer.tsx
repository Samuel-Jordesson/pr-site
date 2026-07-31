"use client";

import { useLocale } from "@/components/LocaleProvider";

const GITHUB_URL = "https://github.com/Samuel-Jordesson/pr-register";

export default function Footer() {
  const { dict } = useLocale();

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant w-full">
      <div className="px-6 md:px-10 py-10 w-full flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <span className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-widest">
            PR System
          </span>

          <div className="flex flex-wrap gap-6 text-body-4">
            <a
              className="text-on-surface-variant hover:text-primary transition-colors"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {dict.footer.github}
            </a>
            <a
              className="text-on-surface-variant hover:text-primary transition-colors"
              href="/documentacao"
            >
              {dict.footer.documentation}
            </a>
            <a
              className="text-on-surface-variant hover:text-primary transition-colors"
              href="/comandos"
            >
              {dict.footer.commands}
            </a>
            <a
              className="text-on-surface-variant hover:text-primary transition-colors"
              href="https://github.com/Samuel-Jordesson/pr-register/blob/main/README.md#licença"
              target="_blank"
              rel="noopener noreferrer"
            >
              {dict.footer.license}
            </a>
          </div>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-on-surface-variant hover:text-foreground transition-colors"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 .5C5.73.5.98 5.24.98 11.52c0 4.94 3.2 9.13 7.65 10.61.56.1.76-.24.76-.54 0-.27-.01-1.16-.02-2.1-3.11.68-3.77-1.32-3.77-1.32-.51-1.3-1.24-1.65-1.24-1.65-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.71 2.6 1.21 3.24.93.1-.72.39-1.21.71-1.49-2.48-.28-5.1-1.24-5.1-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.12 5.52.4.35.76 1.03.76 2.08 0 1.5-.01 2.71-.01 3.08 0 .3.2.65.77.54A11.03 11.03 0 0 0 23.02 11.52C23.02 5.24 18.27.5 12 .5Z" />
            </svg>
          </a>
        </div>

        <div className="pt-6 border-t border-outline-variant/50 text-body-4 text-on-surface-variant/80">
          {dict.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
