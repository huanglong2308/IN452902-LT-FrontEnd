import fs from "node:fs";
import path from "node:path";

const dataDir = "D:/HskMockHub/data";
const hskComplete = JSON.parse(fs.readFileSync(path.join(dataDir, "hsk-complete.min.json"), "utf8"));
const vocabVi = JSON.parse(fs.readFileSync(path.join(dataDir, "vocab-vi.json"), "utf8"));
const hanViet = JSON.parse(fs.readFileSync(path.join(dataDir, "hanviet.json"), "utf8"));
const radicals = JSON.parse(fs.readFileSync(path.join(dataDir, "radicals.json"), "utf8"));

// Helper: pick best Sino-Vietnamese reading for a single character
function getCharHanViet(ch) {
  const entries = hanViet[ch];
  if (!entries || !Array.isArray(entries) || entries.length === 0) return null;
  const first = entries[0];
  if (!Array.isArray(first) || !Array.isArray(first[1]) || first[1].length === 0) return null;
  return first[1][0];
}

function getWordHanViet(word) {
  const parts = [];
  for (const ch of Array.from(word)) {
    const hv = getCharHanViet(ch);
    if (!hv) return "";
    parts.push(hv);
  }
  return parts.join(" ");
}

function parseOldLevel(levels) {
  for (let i = 1; i <= 6; i++) {
    if (levels.includes(`o${i}`)) return i;
  }
  return null;
}

function parseNewLevel(levels) {
  for (let i = 1; i <= 7; i++) {
    if (levels.includes(`n${i}`)) return i;
  }
  return null;
}

const posMap = {
  n: "Danh từ",
  N: "Danh từ",
  v: "Động từ",
  V: "Động từ",
  a: "Tính từ",
  Adj: "Tính từ",
  d: "Phó từ",
  Adv: "Phó từ",
  m: "Lượng từ",
  Cl: "Lượng từ",
  r: "Đại từ",
  Pron: "Đại từ",
  c: "Liên từ",
  Conj: "Liên từ",
  p: "Giới từ",
  Prep: "Giới từ",
  u: "Trợ từ",
  Part: "Trợ từ",
  q: "Số từ",
  Num: "Số từ",
  e: "Thán từ",
  Intj: "Thán từ",
};

const dict = [];
let matchedVi = 0;

for (const entry of hskComplete) {
  const levels = Array.isArray(entry.l) ? entry.l : [];
  const oldLevel = parseOldLevel(levels);
  if (!oldLevel) continue; // Keep complete HSK 1–6 (4,998 words)

  const newLevel = parseNewLevel(levels);
  const firstForm = entry.f?.[0];
  const traditional = firstForm?.t ?? entry.s;
  const pinyin = firstForm?.i?.y ?? "";
  const pinyinNumeric = firstForm?.i?.n ?? "";
  const meaningsEn = Array.isArray(firstForm?.m) ? firstForm.m.slice(0, 4).join("; ") : "";

  const viRows = vocabVi[entry.s];
  let meaningVi = "";
  let pos = "";
  let classifier = "";
  if (Array.isArray(viRows) && viRows.length > 0) {
    const best = viRows[0];
    if (Array.isArray(best)) {
      meaningVi = typeof best[2] === "string" ? best[2].trim() : "";
      pos = typeof best[3] === "string" ? best[3].trim() : "";
      classifier = typeof best[4] === "string" ? best[4].trim() : "";
    }
  }
  if (!meaningVi && Array.isArray(entry.p) && entry.p.length > 0) {
    pos = entry.p[0];
  }
  if (meaningVi) matchedVi++;

  const readablePos = pos
    .split("/")
    .map((p) => posMap[p.trim()] ?? p.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(" / ");

  const wordHv = getWordHanViet(entry.s);

  dict.push({
    simplified: entry.s,
    traditional,
    pinyin,
    pinyinNumeric,
    radical: entry.r ?? "",
    level: oldLevel,
    hsk3Level: newLevel,
    hanViet: wordHv,
    meaningVi,
    meaningEn: meaningsEn,
    pos: readablePos,
    classifier,
    frequency: typeof entry.q === "number" ? entry.q : 99999,
  });
}

// Sort by HSK level, then frequency
dict.sort((a, b) => a.level - b.level || a.frequency - b.frequency || a.simplified.localeCompare(b.simplified));

fs.writeFileSync(path.join(dataDir, "hsk-dictionary.json"), JSON.stringify(dict), "utf8");

// Compact radicals list for fast serving
const compactRadicals = radicals.map((r) => ({
  no: r.no,
  radical: r.radical,
  variants: r.variants ?? [],
  strokes: r.strokes,
  name: r.name,
  meaning: r.meaning,
  pinyin: r.pinyin,
  count: r.count,
}));
fs.writeFileSync(path.join(dataDir, "hsk-radicals.json"), JSON.stringify(compactRadicals), "utf8");

const counts = {};
for (const w of dict) counts[w.level] = (counts[w.level] || 0) + 1;
console.log(`Built hsk-dictionary.json: ${dict.length} words | Vietnamese matched: ${matchedVi} (${((matchedVi / dict.length) * 100).toFixed(1)}%)`);
console.log("By HSK level:", counts);
console.log(`Sample HSK1:`, dict[0]);
console.log(`Sample HSK4:`, dict.find((w) => w.level === 4 && w.meaningVi));
console.log(`Built hsk-radicals.json: ${compactRadicals.length} radicals`);
