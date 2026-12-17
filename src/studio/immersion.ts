import { paradigms, formOrder, forms } from "./inflections.ts";

export type Cue = { text: string; start?: number; end?: number };
export type Book = {
  id: string;
  title: string;
  cues: Cue[];
  translation?: string;
};
export type Bookmark = { index: number; notes: string; completed: boolean };
export type Lexeme = {
  spelling: string;
  kana: string;
  meaning: string;
  form?: string;
  surfaceReading?: string;
};
export type Piece = { text: string; matches?: Lexeme[] };
export type WordIndex = Map<string, Lexeme[]>;
export const textLimit = 100_000;
function timestamp(value: string) {
  const match = value.match(/^(?:(\d{1,3}):)?([0-5]\d):([0-5]\d)[,.](\d{3})$/);
  return match
    ? Number(match[1] || 0) * 3600 +
        Number(match[2]) * 60 +
        Number(match[3]) +
        Number(match[4]) / 1000
    : NaN;
}
export function parseDocument(input: string, subtitles = false): Cue[] {
  if (input.length > textLimit)
    throw Error("Use up to 100,000 characters per text or subtitle file.");
  const raw = input
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim();
  if (!raw) throw Error("Paste a passage or select a non-empty file.");
  if (!subtitles && !raw.includes("-->") && !raw.startsWith("WEBVTT")) {
    const lines = raw
      .split(/\n+|(?<=[。！？])(?=[^」』”）])/u)
      .map((s) => s.trim())
      .filter(Boolean);
    return lines.flatMap((text) => {
      const chars = Array.from(text);
      const chunks: Cue[] = [];
      for (let i = 0; i < chars.length; i += 400)
        chunks.push({ text: chars.slice(i, i + 400).join("") });
      return chunks;
    });
  }
  const cues: Cue[] = [];
  for (const block of raw.split(/\n[ \t]*\n+/)) {
    const lines = block.split("\n").map((s) => s.trim());
    if (/^(NOTE\b|STYLE\b|REGION\b)/.test(lines[0])) continue;
    const timing = lines.findIndex((l) => l.includes("-->"));
    if (timing < 0) continue;
    const [a, b] = lines[timing].split(/\s*-->\s*/);
    const start = timestamp(a),
      end = timestamp(b.split(/\s/)[0]);
    const text = lines
      .slice(timing + 1)
      .join("\n")
      .replace(/<[^>\n]*>/g, "")
      .replace(/\{\\[^}]*\}/g, "")
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&amp;", "&")
      .replaceAll("&nbsp;", " ")
      .trim();
    if (text && Number.isFinite(start) && end > start)
      cues.push({ text, start, end });
  }
  if (!cues.length)
    throw Error(
      "No valid captions found. Use a UTF-8 SRT or WebVTT file with start and end times.",
    );
  return cues.sort((a, b) => a.start! - b.start!);
}
export function cueAt(cues: Cue[], seconds: number) {
  let low = 0,
    high = cues.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if ((cues[mid].start ?? Infinity) <= seconds) low = mid + 1;
    else high = mid;
  }
  return low > 0 && (cues[low - 1].end ?? 0) > seconds ? low - 1 : -1;
}
export function timecode(seconds: number) {
  const n = Math.floor(seconds);
  return [Math.floor(n / 60), n % 60]
    .map((i) => String(i).padStart(2, "0"))
    .join(":");
}
export function wordIndex(
  glossary: readonly Lexeme[],
  words: readonly Lexeme[],
) {
  const index: WordIndex = new Map();
  function add(key: string, entry: Lexeme) {
    if (!key || key.length > 30) return;
    const existing = index.get(key) ?? [];
    if (
      !existing.some(
        (e) =>
          e.spelling === entry.spelling &&
          e.kana === entry.kana &&
          e.form === entry.form,
      )
    )
      existing.push(entry);
    index.set(key, existing);
  }
  for (const e of glossary) {
    add(e.spelling, e);
    if (e.kana.length > 1) add(e.kana, e);
  }
  for (const p of paradigms) {
    const entry = { spelling: p.base, kana: p.kana, meaning: p.meaning };
    add(p.base, entry);
    add(p.kana, entry);
    for (const f of formOrder) {
      const written = p.written[f],
        kana = p.readings[f];
      if (!written || !kana || written === p.base) continue;
      const form = { ...entry, form: forms[f], surfaceReading: kana };
      add(written, form);
      add(kana, form);
    }
  }
  for (const word of words)
    if (/\p{Script=Han}|[ァ-ヶ]/u.test(word.spelling)) add(word.spelling, word);
  return index;
}
export function annotate(input: string, index: WordIndex) {
  const pieces: Piece[] = [];
  for (let i = 0; i < input.length;) {
    let matches: Lexeme[] | undefined;
    let text = "";
    for (let j = Math.min(input.length, i + 30); j > i; j--) {
      text = input.slice(i, j);
      matches = index.get(text);
      if (matches) break;
    }
    const prev = pieces[pieces.length - 1];
    if (!matches && prev && !prev.matches) prev.text += text;
    else pieces.push({ text, matches });
    i += text.length;
  }
  return pieces;
}
