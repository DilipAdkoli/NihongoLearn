import { useState } from "react";
import { glossaryEntries } from "./glossaryEntries";
import { passageMatches } from "./passageMatches";

const spellings = glossaryEntries.map((entry) => entry.spelling);
export default function PassageLookup({
  onLookup,
}: {
  onLookup: (word: string) => void;
}) {
  const [passage, setPassage] = useState("");
  const [matches, setMatches] = useState<ReturnType<
    typeof passageMatches
  > | null>(null);
  return (
    <details
      style={{
        fontFamily: "system-ui",
        padding: 14,
        background: "#f6faf7",
        color: "#203730",
        borderRadius: 12,
      }}
    >
      <summary style={{ cursor: "pointer" }}>
        Read your own Japanese text
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setMatches(passageMatches(passage, spellings));
        }}
      >
        <label style={{ display: "block", margin: "12px 0" }}>
          Paste up to 2,000 characters. Find glossary words and common forms of
          nine beginner verbs.
          <textarea
            lang="ja"
            style={{
              display: "block",
              width: "100%",
              boxSizing: "border-box",
              fontSize: 18,
              marginTop: 8,
            }}
            rows={3}
            maxLength={2000}
            value={passage}
            placeholder="本屋の営業時間は何時ですか。"
            onChange={(event) => {
              setPassage(event.target.value);
              setMatches(null);
            }}
          />
        </label>
        <button disabled={!passage.trim()}>Find words</button>
      </form>
      {matches && (
        <div aria-live="polite">
          <p>
            {matches.length
              ? "Choose a spelling to see its glossary entry below."
              : "No matching spellings in the lesson glossary."}
          </p>
          {matches.map(({ surface, spelling }) => (
            <button
              key={surface}
              lang="ja"
              style={{ minHeight: 44, margin: 2 }}
              onClick={() => onLookup(spelling)}
            >
              {surface === spelling ? surface : surface + " → " + spelling}
            </button>
          ))}
        </div>
      )}
    </details>
  );
}
