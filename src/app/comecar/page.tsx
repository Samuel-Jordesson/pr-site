"use client";

import Link from "next/link";
import CopyBlock from "@/components/CopyBlock";
import { useLocale } from "@/components/LocaleProvider";

export default function ComecarPage() {
  const { dict } = useLocale();
  const t = dict.comecar;

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-16 w-full py-20">
      <div className="mb-12">
        <span className="text-label-caps text-primary-container uppercase tracking-widest block mb-2">
          {t.label}
        </span>
        <h1 className="text-headline-12-mobile md:text-headline-12 mb-4">
          {t.title}
        </h1>
        <p className="text-body-6 text-on-surface-variant">{t.intro}</p>
      </div>

      <section className="mb-12">
        <h2 className="text-body-6 font-bold mb-4 uppercase tracking-wide text-on-surface-variant">
          {t.step1Title}
        </h2>
        <CopyBlock command="curl -fsSL https://raw.githubusercontent.com/Samuel-Jordesson/pr-register/main/install.sh | sh" />
        <p className="text-body-4 text-on-surface-variant mt-4">
          {t.step1Desc}
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-body-6 font-bold mb-4 uppercase tracking-wide text-on-surface-variant">
          {t.step2Title}
        </h2>
        <div className="overflow-x-auto rounded-xl border border-surface-variant">
          <table className="w-full text-body-4">
            <thead>
              <tr className="bg-surface-container-low text-left">
                <th className="px-6 py-4 font-bold whitespace-nowrap">
                  {t.envHeaderVar}
                </th>
                <th className="px-6 py-4 font-bold">{t.envHeaderEffect}</th>
              </tr>
            </thead>
            <tbody>
              {t.envTable.map((v) => (
                <tr key={v.name} className="border-t border-surface-variant/60">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <code className="text-code-6 text-primary bg-black/40 px-2 py-0.5 rounded">
                      {v.name}
                    </code>
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant">
                    {v.effect}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-body-6 font-bold mb-4 uppercase tracking-wide text-on-surface-variant">
          {t.step3Title}
        </h2>
        <CopyBlock command="cd my-project && pr npm run dev" />
        <p className="text-body-4 text-on-surface-variant mt-4">
          {t.step3Desc}
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-body-6 font-bold mb-4 uppercase tracking-wide text-on-surface-variant">
          {t.step4Title}
        </h2>
        <CopyBlock command="pr register" />
        <p className="text-body-4 text-on-surface-variant mt-4">
          {t.step4Desc}
        </p>
      </section>

      <div className="flex flex-wrap gap-3 pt-4 border-t border-outline-variant">
        <Link
          href="/documentacao"
          className="bg-primary-container text-on-primary-container text-sm font-semibold px-5 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
        >
          {t.viewDocs}
        </Link>
        <Link
          href="/comandos"
          className="bg-transparent border border-outline text-on-surface text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-surface-container transition-colors"
        >
          {t.viewCommands}
        </Link>
      </div>
    </main>
  );
}
