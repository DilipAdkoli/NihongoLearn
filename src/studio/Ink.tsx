import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";
import {
  type Point,
  type Stroke,
  pathShape,
  sampleStroke,
} from "./handwriting";

export function DrawingBoard({
  lines,
  change,
  children,
  label = "Kanji handwriting pad",
}: {
  lines: Stroke[];
  change: (v: Stroke[]) => void;
  children?: ReactNode;
  label?: string;
}) {
  const [draft, setDraft] = useState<Point[]>([]);
  const drawing = useRef<number | null>(null);
  function point(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * 109) / rect.width,
      y: ((e.clientY - rect.top) * 109) / rect.height,
    };
  }
  return (
    <svg
      className="ink"
      viewBox="0 0 109 109"
      aria-label={label}
      role="img"
      onPointerDown={(e) => {
        if (drawing.current !== null || e.button !== 0 || lines.length >= 48)
          return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drawing.current = e.pointerId;

        setDraft([point(e)]);
      }}
      onPointerMove={(e) => {
        if (drawing.current === e.pointerId) {
          const pt = point(e);
          setDraft((prev) => (prev.length >= 1200 ? prev : [...prev, pt]));
        }
      }}
      onPointerCancel={() => {
        drawing.current = null;
        setDraft([]);
      }}
      onPointerUp={(e) => {
        if (drawing.current === e.pointerId) {
          drawing.current = null;
          change([...lines, [...draft, point(e)]]);
          setDraft([]);
        }
      }}
    >
      <path
        d="M54.5 0V109 M0 54.5H109"
        stroke="var(--line)"
        strokeDasharray="3 3"
        strokeWidth="0.6"
      />
      {children}
      {[...lines, draft].map((points, i) => (
        <polyline
          key={i}
          points={points.map((p) => p.x + "," + p.y).join(" ")}
          stroke="var(--clay)"
          fill="none"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function Ink({ paths }: { paths: string[] }) {
  const [visible, setVisible] = useState(paths.length);
  const [playing, setPlaying] = useState(false);
  const [guide, setGuide] = useState(true);
  const [lines, setLines] = useState<Point[][]>([]);

  const [feedback, setFeedback] = useState("");

  const model = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (visible >= paths.length) setPlaying(false);
      else setVisible(visible + 1);
    }, 640);
    return () => clearTimeout(timer);
  }, [visible, playing, paths.length]);
  function compare() {
    const refs = model.current?.querySelectorAll("path");
    if (!refs || !lines.length) return;
    let mismatch = 0;
    let shape = false;
    lines.slice(0, refs.length).forEach((line, i) => {
      const expected = refs[i];
      const start = expected.getPointAtLength(0),
        end = expected.getPointAtLength(expected.getTotalLength());
      const first = line[0],
        last = line[line.length - 1];
      if (
        !mismatch &&
        (Math.hypot(first.x - start.x, first.y - start.y) > 18 ||
          Math.hypot(last.x - end.x, last.y - end.y) > 18)
      )
        mismatch = i + 1;
      if (!mismatch) {
        const model = pathShape(expected);
        const user = sampleStroke(line);
        if (
          user.some(
            (pt, n) => Math.hypot(pt.x - model[n].x, pt.y - model[n].y) > 17,
          )
        ) {
          mismatch = i + 1;
          shape = true;
        }
      }
    });
    setFeedback(
      mismatch
        ? (shape
            ? "Compare the shape of stroke "
            : "Compare the start and end of stroke ") +
            mismatch +
            " with the guide."
        : lines.length !== refs.length
          ? "You drew " +
            lines.length +
            " strokes. The guide has " +
            refs.length +
            "."
          : "Stroke count and sampled points match the guide. Compare the shapes by eye.",
    );
    setVisible(mismatch || paths.length);
    setGuide(true);
    setPlaying(false);
  }
  if (!paths.length) return <p>No stroke guide for this character.</p>;
  return (
    <div className="stack">
      <DrawingBoard
        lines={lines}
        change={(next) => {
          setLines(next);
          setFeedback("");
        }}
      >
        <g
          ref={model}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
        >
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength="1"
              opacity={!guide || visible <= i ? 0 : lines.length ? 0.32 : 1}
              className={playing && i === visible - 1 ? "writing" : ""}
              stroke={
                i === visible - 1 && visible < paths.length
                  ? "var(--clay)"
                  : "var(--ink)"
              }
            />
          ))}
        </g>
      </DrawingBoard>

      <div className="row">
        <button
          onClick={() => {
            if (playing) {
              setPlaying(false);
              return;
            }
            setGuide(true);
            setVisible(visible === paths.length ? 1 : visible + 1);
            setPlaying(true);
          }}
        >
          {playing ? "Pause" : "Animate"}
        </button>
        <button
          aria-label="Previous stroke"
          disabled={!visible || !guide}
          onClick={() => {
            setPlaying(false);
            setVisible(visible - 1);
          }}
        >
          −
        </button>
        <span>
          {guide ? visible : 0} / {paths.length}
        </span>
        <button
          aria-label="Next stroke"
          disabled={visible === paths.length || !guide}
          onClick={() => {
            setPlaying(false);
            setVisible(visible + 1);
          }}
        >
          +
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setGuide(!guide);
            setVisible(paths.length);
          }}
        >
          {guide ? "Hide guide" : "Show guide"}
        </button>
      </div>
      <small>
        Trace with a finger or mouse, or hide the guide to write from memory.
      </small>
      <div className="row">
        <button
          disabled={!lines.length}
          onClick={() => {
            setLines(lines.slice(0, -1));
            setFeedback("");
          }}
        >
          Undo
        </button>
        <button
          disabled={!lines.length}
          onClick={() => {
            setLines([]);
            setFeedback("");
          }}
        >
          Clear
        </button>
        <button disabled={!lines.length} onClick={compare}>
          Check strokes
        </button>
      </div>
      {feedback && <p role="status">{feedback}</p>}
    </div>
  );
}
