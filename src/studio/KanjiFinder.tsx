import { useEffect, useRef, useState } from "react";
import { DrawingBoard } from "./Ink";
import {
  byParts,
  centered,
  parts,
  pathShape,
  sampleStroke,
  writingDistance,
  type Stroke,
} from "./handwriting";
type Index = { glyph: string; meanings: string[]; strokes: number };
type Props = {
  index: Index[];
  diagrams: Record<string, string[]>;
  choose: (glyph: string) => void;
};
function Finder({ index, diagrams, choose }: Props) {
  const [drawn, set] = useState<Stroke[]>([]);
  const [draw, mode] = useState(true);
  const [selected, pick] = useState<string[]>([]);
  const [loose, toggle] = useState(false);
  const [top, results] = useState<string[]>();
  const [busy, working] = useState(false);
  const [issue, warn] = useState("");
  const job = useRef(0);
  function reset() {
    job.current++;
    working(false);
    results(undefined);
    warn("");
  }
  useEffect(
    () => () => {
      job.current++;
    },
    [],
  );
  function change(lines: Stroke[]) {
    reset();
    set(lines);
  }
  async function find() {
    if (!drawn.length || busy) return;
    reset();
    working(true);
    const id = job.current;
    const matches: { score: number; glyph: string }[] = [];
    const input = centered(drawn.map(sampleStroke));
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    try {
      let stamp = performance.now();
      for (const [glyph, paths] of Object.entries(diagrams)) {
        if (Math.abs(paths.length - drawn.length) > (loose ? 1 : 0)) continue;
        if (performance.now() - stamp > 16) {
          await new Promise<void>((resolve) => setTimeout(resolve, 0));
          if (job.current !== id) return;
          stamp = performance.now();
        }
        const study = centered(
          paths.map((d) => {
            path.setAttribute("d", d);
            return pathShape(path);
          }),
        );
        matches.push({ glyph, score: writingDistance(input, study) });
      }
      results(
        matches
          .sort((a, b) => a.score - b.score)
          .slice(0, 12)
          .map((m) => m.glyph),
      );
    } catch {
      warn("Shape comparison is unavailable here. Try finding by component.");
    } finally {
      if (job.current === id) working(false);
    }
  }
  const matches = draw
    ? top
    : selected.length
      ? index.filter((c) => byParts(c.glyph, selected)).map((c) => c.glyph)
      : undefined;
  return (
    <div className="stack">
      <div className="row">
        <button
          aria-pressed={draw}
          onClick={() => {
            reset();
            mode(true);
          }}
        >
          Draw
        </button>
        <button
          aria-pressed={!draw}
          onClick={() => {
            reset();
            mode(false);
          }}
        >
          Components
        </button>
      </div>
      {draw ? (
        <>
          <p>
            Draw one character in the usual stroke order. Lift your finger or
            pointer after each stroke.
          </p>
          <DrawingBoard
            lines={drawn}
            change={change}
            label="Draw a kanji to find it"
          />
          <div className="row">
            <button
              disabled={!drawn.length}
              onClick={() => change(drawn.slice(0, -1))}
            >
              Undo stroke
            </button>
            <button disabled={!drawn.length} onClick={() => change([])}>
              Clear drawing
            </button>
            <span>
              {drawn.length} {drawn.length === 1 ? "stroke" : "strokes"}
            </span>
          </div>
          <label>
            <input
              type="checkbox"
              checked={loose}
              onChange={(e) => {
                reset();
                toggle(e.target.checked);
              }}
            />{" "}
            Include one stroke more or fewer
          </label>
          <button
            disabled={busy || !drawn.length}
            className="primary"
            onClick={() => void find()}
          >
            {busy ? "Comparing…" : "Find by shape"}
          </button>
          <small>
            The drawing stays in this tab. Matches compare stroke order,
            direction and shape. A result is a suggestion, so check the
            character and its reading.
          </small>
          {issue && <p role="alert">{issue}</p>}
        </>
      ) : (
        <>
          <p>
            Choose one or more parts you recognize. Each result has all your
            selected parts. This list covers examples of {parts.length} common
            components.
          </p>
          <div className="row">
            {parts.map(([glyph, name]) => {
              const chosen = selected.includes(glyph);
              return (
                <button
                  key={glyph}
                  aria-pressed={chosen}
                  onClick={() =>
                    pick(
                      chosen
                        ? selected.filter((x) => x !== glyph)
                        : [...selected, glyph],
                    )
                  }
                >
                  <span className="jp" lang="ja">
                    {glyph}
                  </span>
                  {name}
                </button>
              );
            })}
          </div>
          {!!selected.length && (
            <button onClick={() => pick([])}>Clear components</button>
          )}
        </>
      )}
      {matches && (
        <>
          <strong role="status">
            {!matches.length
              ? draw
                ? "No match for that count. Try allowing one more or fewer strokes."
                : "No examples in this set. Remove a component to widen the search."
              : draw
                ? "Closest shapes"
                : matches.length + " examples"}
          </strong>
          <div className="row">
            {matches.map((glyph) => (
              <button
                key={glyph}
                onClick={() => choose(glyph)}
                aria-label={"Open " + glyph}
              >
                <span className="jp" lang="ja">
                  {glyph}
                </span>
                {index.find((c) => c.glyph === glyph)?.meanings[0]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
export function KanjiFinder(props: Props) {
  const [open, set] = useState(false);
  return (
    <div className="stack">
      <button aria-expanded={open} onClick={() => set(!open)}>
        {open ? "Close finder" : "Find by drawing or component"}
      </button>
      {open && (
        <Finder
          {...props}
          choose={(glyph) => {
            props.choose(glyph);
            set(false);
          }}
        />
      )}
    </div>
  );
}
export function ComponentNotes({ glyph }: { glyph: string }) {
  const matches = parts.filter((p) => p[2].includes(glyph));
  if (!matches.length) return null;
  return (
    <div className="row">
      {matches.map(([part, name]) => (
        <span className="tag" key={part}>
          <span className="jp" lang="ja">
            {part}
          </span>{" "}
          · {name}
        </span>
      ))}
    </div>
  );
}
