const TONE_1 = /[āēīōūǖĀĒĪŌŪǕ]/;
const TONE_2 = /[áéíóúǘÁÉÍÓÚǗ]/;
const TONE_3 = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
const TONE_4 = /[àèìòùǜÀÈÌÒÙǛ]/;

function toneColorClass(token: string): string {
  if (TONE_1.test(token)) return "text-teal-700";     // Thanh 1 (ngang, cao)
  if (TONE_2.test(token)) return "text-emerald-700";  // Thanh 2 (lên)
  if (TONE_3.test(token)) return "text-amber-700";    // Thanh 3 (uốn)
  if (TONE_4.test(token)) return "text-[#b83227]";    // Thanh 4 (xuống)
  return "text-stone-500";                            // Thanh nhẹ
}

export function PinyinText({
  text,
  colored = true,
  className = "",
}: {
  text: string;
  colored?: boolean;
  className?: string;
}) {
  if (!colored) {
    return <span className={`text-stone-500 ${className}`}>{text}</span>;
  }

  const tokens = text.split(/(\s+)/);
  return (
    <span className={className}>
      {tokens.map((tok, i) =>
        /^\s+$/.test(tok) ? (
          <span key={i}>{tok}</span>
        ) : (
          <span key={i} className={toneColorClass(tok)}>
            {tok}
          </span>
        )
      )}
    </span>
  );
}

export function ToneLegend({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-stone-500 ${className}`}>
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-teal-600" /> Thanh 1 (ā)
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-emerald-600" /> Thanh 2 (á)
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-amber-600" /> Thanh 3 (ǎ)
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-[#b83227]" /> Thanh 4 (à)
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="h-2 w-2 rounded-full bg-stone-400" /> Thanh nhẹ
      </span>
    </div>
  );
}
