"use client";

import { useEffect, useState } from "react";

type CopyButtonProps = {
  text: string;
  className?: string;
  label?: string;
};

export function CopyButton({ text, className = "", label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [isCopying, setIsCopying] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(t);
  }, [copied]);

  async function onCopy() {
    if (isCopying) return;
    setIsCopying(true);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } finally {
      setIsCopying(false);
    }
  }

  return (
    <button
      type="button"
      className={`rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-60 ${className}`}
      onClick={onCopy}
      disabled={isCopying || text.length === 0}
      aria-label={copied ? "Copied" : label}
    >
      {copied ? "Copied" : label}
    </button>
  );
}
