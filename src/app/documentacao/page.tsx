import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import GithubSlugger from "github-slugger";
import {
  defaultLocale,
  getDictionary,
  isLocale,
  localeCookieName,
} from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Documentation | PR System",
  description:
    "Full PR System reference: installation, usage, domains, Cloudflare, internal architecture, and how to contribute.",
};

function getDocs(file: string) {
  const filePath = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    file,
  );
  return fs.readFileSync(filePath, "utf-8");
}

function getToc(content: string) {
  const slugger = new GithubSlugger();
  const toc: { id: string; text: string }[] = [];
  const lines = content.split("\n");
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{1,6})\s+(.+)$/.exec(line);
    if (!match) continue;

    const level = match[1].length;
    const text = match[2].trim();
    const id = slugger.slug(text);

    if (level === 2) {
      toc.push({ id, text });
    }
  }

  return toc;
}

export default async function DocumentacaoPage() {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(localeCookieName)?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : defaultLocale;
  const dict = getDictionary(locale);

  const content = getDocs(dict.documentacao.file);
  const toc = getToc(content);

  return (
    <main className="w-full px-6 md:px-10 py-12 md:py-16">
      <div className="max-w-6xl mx-auto mb-10">
        <span className="text-label-caps text-primary-container uppercase tracking-widest block mb-2">
          {dict.documentacao.label}
        </span>
        <h1 className="text-headline-12-mobile md:text-headline-12">
          {dict.documentacao.title}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_240px] gap-12">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 flex flex-col gap-0.5 max-h-[calc(100vh-7rem)] overflow-y-auto text-sm pr-4 border-r border-outline-variant/40">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="py-1.5 text-on-surface-variant hover:text-foreground transition-colors"
              >
                {item.text}
              </a>
            ))}
          </nav>
        </aside>

        <article className="prose-pr min-w-0 max-w-3xl mx-auto w-full">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSlug]}
          >
            {content}
          </ReactMarkdown>
        </article>

        <div className="hidden lg:block" aria-hidden="true" />
      </div>
    </main>
  );
}
