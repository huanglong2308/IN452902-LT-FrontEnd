"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Printer } from "lucide-react";
import Link from "next/link";

export function ResultActions({ verificationToken }: { verificationToken: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/verify/${verificationToken}`;
    await navigator.clipboard.writeText(url).catch(() => null);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="no-print flex flex-wrap gap-2 pt-2">
      <Link
        href={`/verify/${verificationToken}`}
        className="btn-lacquer inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
      >
        <ExternalLink className="h-3.5 w-3.5" />
        Mở trang tra cứu công khai
      </Link>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e1d8] bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-[#0f766e]" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Đã chép link" : "Sao chép link QR"}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[#e7e1d8] bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
      >
        <Printer className="h-3.5 w-3.5" />
        In phiếu điểm
      </button>
    </div>
  );
}
