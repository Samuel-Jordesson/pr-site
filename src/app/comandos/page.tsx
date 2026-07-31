"use client";

import CommandTable from "@/components/CommandTable";
import { useLocale } from "@/components/LocaleProvider";

export default function ComandosPage() {
  const { dict } = useLocale();
  const t = dict.comandos;

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-16 w-full py-20">
      <div className="mb-12 max-w-2xl">
        <span className="text-label-caps text-primary-container uppercase tracking-widest block mb-2">
          {t.label}
        </span>
        <h1 className="text-headline-12-mobile md:text-headline-12 mb-4">
          {t.title}
        </h1>
        <p className="text-body-6 text-on-surface-variant">{t.intro}</p>
      </div>

      <div className="flex flex-col gap-12">
        {t.groups.map((group) => (
          <section key={group.title}>
            <h2 className="text-body-6 font-bold mb-4 uppercase tracking-wide text-on-surface-variant">
              {group.title}
            </h2>
            <CommandTable
              commands={group.commands}
              colCommand={t.colCommand}
              colAliases={t.colAliases}
              colDesc={t.colDesc}
            />
          </section>
        ))}
      </div>
    </main>
  );
}
