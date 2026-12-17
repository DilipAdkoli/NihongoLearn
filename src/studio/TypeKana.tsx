import { toKana } from "wanakana";
export function TypeKana({
  value,
  change,
}: {
  value: string;
  change: (v: string) => void;
}) {
  const candidate = toKana(value);
  if (!/[a-z]/i.test(value) || candidate === value) return null;
  return (
    <button
      type="button"
      title="Lowercase becomes hiragana. Use capitals for katakana."
      onClick={() => change(candidate)}
    >
      Convert to kana · {candidate.slice(0, 32)}
      {candidate.length > 32 ? "…" : ""}
    </button>
  );
}
