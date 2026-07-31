"use client";

import { useEffect, useState } from "react";

const menuItems = [
  {
    label: "registrar domínio",
    desc: "publica um projeto num domínio seu, com https",
    active: true,
  },
  { label: "rodar projeto", desc: "sobe um projeto em segundo plano" },
  {
    label: "conectar Cloudflare",
    desc: "publica por túnel, sem precisar de IP público",
  },
  { label: "sair", muted: true },
];

export default function TerminalMockup() {
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setBlink((b) => !b), 600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex-1 w-full max-w-2xl">
      <div className="bg-black rounded-xl border border-surface-variant p-6 terminal-glow overflow-hidden text-code-6 shadow-2xl">
        <div className="flex items-center gap-2 mb-6 border-b border-surface-variant pb-2">
          <div className="w-3 h-3 rounded-full bg-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/50" />
          <span className="ml-4 text-on-surface-variant text-xs opacity-50">
            pr-system — bash
          </span>
        </div>

        <div className="space-y-4 leading-relaxed">
          <div className="ascii-text text-2xl font-black mb-4">
            PR SYSTEM
          </div>
          <div className="text-on-surface-variant mb-6">
            Rode qualquer projeto em segundo plano e publique cada um no seu
            próprio domínio, com HTTPS automático.
          </div>
          <div className="flex flex-wrap gap-6 text-on-tertiary-fixed-variant text-xs opacity-60 border-b border-surface-variant/30 pb-2">
            <span>versão 0.1.0</span>
            <span>•</span>
            <span>zero dependências</span>
            <span>•</span>
            <span>pr help para comandos</span>
          </div>
          <div className="pt-4">
            <span className="text-on-surface-variant">
              o que você quer fazer?
            </span>
          </div>
          <div className="space-y-2">
            {menuItems.map((item) => (
              <div
                key={item.label}
                className={
                  "flex items-start gap-4 " +
                  (item.active
                    ? "text-primary-container"
                    : item.muted
                      ? "text-on-surface/40"
                      : "text-on-surface/80")
                }
              >
                <span style={{ opacity: item.active && blink ? 1 : 0 }}>
                  →
                </span>
                <span className="min-w-[140px]">{item.label}</span>
                {item.desc && (
                  <span className="text-on-tertiary-fixed-variant opacity-60">
                    {item.desc}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="pt-6 text-on-tertiary-fixed-variant text-xs opacity-40 italic">
            ↑ ↓ para navegar • enter para escolher • esc para sair
          </div>
        </div>
      </div>
    </div>
  );
}
