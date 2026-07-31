"use client";

import { useState } from "react";

export default function CopyBlock({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bg-black rounded-xl border border-surface-variant max-w-3xl mx-auto flex items-center gap-3 pl-4 pr-2 py-2">
      <code className="text-code-6 text-primary whitespace-nowrap overflow-hidden text-ellipsis flex-1 min-w-0">
        {command}
      </code>
      <button
        onClick={handleCopy}
        aria-label="Copy command"
        className="flex-shrink-0 flex items-center gap-1 text-xs font-medium text-on-surface-variant hover:text-on-surface bg-surface-container-high hover:bg-surface-container-highest transition-colors rounded-md px-2.5 py-1.5"
      >
        <span className="material-symbols-outlined text-base">
          {copied ? "check" : "content_copy"}
        </span>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
