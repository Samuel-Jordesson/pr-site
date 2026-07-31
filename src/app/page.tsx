"use client";

import Link from "next/link";
import TerminalMockup from "@/components/TerminalMockup";
import CopyBlock from "@/components/CopyBlock";
import CreatorSection from "@/components/CreatorSection";
import Lightfall from "@/components/Lightfall";
import { useLocale } from "@/components/LocaleProvider";

export default function Home() {
  const { dict } = useLocale();
  const t = dict.home;

  return (
    <main className="w-full">
      <section className="relative -mt-16 pt-16 w-full overflow-hidden min-h-[90vh] flex items-center">
        <div className="absolute inset-0 -z-20 opacity-50">
          <Lightfall
            colors={["#ff6c05", "#656565", "#F97316"]}
            backgroundColor="#ff822b"
            speed={0.5}
            streakCount={5}
            streakWidth={0.8}
            streakLength={1}
            density={0.6}
            twinkle={1}
            glow={0.7}
            backgroundGlow={0.5}
            zoom={3}
            opacity={1}
            mouseInteraction
            mouseStrength={0.5}
            mouseRadius={1}
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/70 via-transparent to-background pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 md:px-16 py-20 flex flex-col lg:flex-row items-center gap-20 w-full">
          <div className="flex-1 text-left">
            <h1 className="text-headline-12-mobile md:text-display-12 mb-6 max-w-2xl">
              {t.heroTitle}{" "}
              <span className="text-primary-container">
                {t.heroHighlight}
              </span>
            </h1>
            <p className="text-body-6 text-on-surface-variant mb-12 max-w-xl">
              {t.heroDesc}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/comecar"
                className="bg-primary-container text-on-primary-container text-sm font-semibold px-5 py-2.5 rounded-lg flex items-center gap-2 hover:opacity-90 transition-all"
              >
                {t.getStarted}
                <span className="material-symbols-outlined text-lg">
                  arrow_forward
                </span>
              </Link>
              <Link
                href="/documentacao"
                className="bg-transparent border border-outline text-on-surface text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-surface-container transition-colors"
              >
                {t.viewDocs}
              </Link>
            </div>

            <div className="mt-20 pt-12 border-t border-outline-variant flex flex-wrap items-center gap-12 grayscale opacity-50">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">
                  developer_mode
                </span>
                <span className="text-label-caps uppercase tracking-widest">
                  {t.builtForDevs}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined">security</span>
                <span className="text-label-caps uppercase tracking-widest">
                  {t.zeroTrust}
                </span>
              </div>
            </div>
          </div>

          <TerminalMockup />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-16 py-20">
        <div className="text-center mb-12">
          <span className="text-label-caps text-primary-container uppercase tracking-widest block mb-2">
            {t.archLabel}
          </span>
          <h2 className="text-headline-12">{t.archTitle}</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.features.map((f) => (
            <div
              key={f.title}
              className="bg-surface-container-low border border-surface-variant p-6 rounded-xl hover:border-primary-container/30 transition-all group"
            >
              <div className="w-12 h-12 bg-surface-container-highest rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary-container/10 transition-colors">
                <span className="material-symbols-outlined text-primary-container">
                  {f.icon}
                </span>
              </div>
              <h3 className="text-body-6 font-bold mb-2">{f.title}</h3>
              <p className="text-body-4 text-on-surface-variant">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="install"
        className="max-w-7xl mx-auto px-4 md:px-16 py-20 scroll-mt-24"
      >
        <div className="text-center mb-12">
          <span className="text-label-caps text-primary-container uppercase tracking-widest block mb-2">
            {t.installLabel}
          </span>
          <h2 className="text-headline-12">{t.installTitle}</h2>
        </div>
        <CopyBlock command="curl -fsSL https://raw.githubusercontent.com/Samuel-Jordesson/pr-register/main/install.sh | sh" />
        <p className="text-center text-body-4 text-on-surface-variant mt-4">
          {t.installDesc}{" "}
          <Link href="/comecar" className="text-primary underline">
            {t.installLinkText}
          </Link>
          .
        </p>
      </section>

      <CreatorSection />
    </main>
  );
}
