import { useState } from "react";
import {
  particleClinic,
  particleOptions,
  readParticle,
} from "./particlePrompts";

export default function ParticleClinic() {
  const [queue, setQueue] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [missed, setMissed] = useState<number[]>([]);
  const [typed, setTyped] = useState(false);
  const [draft, setDraft] = useState("");
  const question = particleClinic[queue[index]];

  function start(ids: number[]) {
    setDraft("");
    setQueue(ids);
    setIndex(0);
    setMissed([]);
    setAnswer("");
  }

  function choose(value: string) {
    if (answer) return;
    setAnswer(value);
    if (value !== question[2]) setMissed([...missed, queue[index]]);
  }

  return (
    <section
      aria-label="Particle practice"
      style={{
        padding: 18,
        border: "1px solid #80998c",
        borderRadius: 14,
        fontFamily: "system-ui",
        background: "#f6faf7",
        color: "#203730",
      }}
    >
      <h2 style={{ marginTop: 0 }}>Particle practice</h2>
      {question ? (
        <>
          <p>
            Question {index + 1} of {queue.length}
          </p>
          <p lang="ja" style={{ fontSize: 24 }}>
            {question[0]}
          </p>
          <p>{question[1]}</p>
          {typed ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (draft.trim()) choose(readParticle(draft));
              }}
            >
              <label>
                Missing particle (kana or romaji){" "}
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  disabled={!!answer}
                  autoComplete="off"
                  maxLength={12}
                />
              </label>
              <button disabled={!!answer || !draft.trim()}>Check answer</button>
            </form>
          ) : (
            <div aria-label="Choose the missing particle" role="group">
              {particleOptions.map((value) => (
                <button
                  key={value}
                  lang="ja"
                  disabled={!!answer}
                  onClick={() => choose(value)}
                  style={{
                    minWidth: 44,
                    minHeight: 44,
                    margin: 2,
                    fontSize: 20,
                  }}
                >
                  {value}
                </button>
              ))}
            </div>
          )}
          <div aria-live="polite">
            {answer && (
              <p>
                {answer === question[2]
                  ? "Correct."
                  : "Use " + question[2] + "."}{" "}
                <span lang="ja">{question[0].replace("＿", question[2])}</span>{" "}
                {question[3]}
              </p>
            )}
          </div>
          {answer && (
            <button
              onClick={() => {
                setDraft("");
                setAnswer("");
                setIndex(index + 1);
              }}
            >
              {index + 1 === queue.length ? "See results" : "Next question"}
            </button>
          )}
        </>
      ) : (
        <>
          <p>
            {queue.length
              ? `You answered ${queue.length - missed.length} of ${queue.length} correctly this round.`
              : "Choose the missing particle in 12 everyday sentences. Use the English meaning as a clue."}
          </p>
          <label style={{ display: "block", marginBottom: 12 }}>
            <input
              type="checkbox"
              checked={typed}
              onChange={(event) => setTyped(event.target.checked)}
            />{" "}
            Type answers from memory
          </label>
          {missed.length > 0 && (
            <button onClick={() => start(missed)}>
              Retry missed sentences ({missed.length})
            </button>
          )}
          <button onClick={() => start(particleClinic.map((_, id) => id))}>
            {queue.length ? "Practice all again" : "Start particle practice"}
          </button>
        </>
      )}
    </section>
  );
}
