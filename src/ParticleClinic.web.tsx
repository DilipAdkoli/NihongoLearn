import { useRef, useState } from "react";
import {
  particleClinic,
  particleOptions,
  particleIds,
  readParticle,
} from "./particlePrompts";

import { useStudy } from "./study";
import { reviewQueue } from "./review";
import type { Attempt } from "./storage.types";

export default function ParticleClinic({
  reviewTime,
  retryId,
}: {
  retryId?: string;
  reviewTime?: number;
}) {
  const { data, answer: recordAnswer } = useStudy();
  const saving = useRef(false);
  const pending = useRef<Attempt | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const review = reviewTime !== undefined;
  const cards = review ? reviewQueue(data, particleIds, reviewTime) : [];
  const due = cards.filter((card) => card.dueAt <= (reviewTime ?? 0));

  const retryIndex = particleIds.findIndex((id) => id === retryId);
  const [queue, setQueue] = useState<number[]>(
    retryIndex >= 0 ? [retryIndex] : [],
  );
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [missed, setMissed] = useState<number[]>([]);
  const [typed, setTyped] = useState(review || retryIndex >= 0);
  const [draft, setDraft] = useState("");
  const question = particleClinic[queue[index]];

  function start(ids: number[]) {
    setDraft("");
    setQueue(ids);
    setIndex(0);
    setMissed([]);
    setAnswer("");
  }

  async function choose(value: string) {
    if (answer || saving.current || !value) return;
    saving.current = true;
    setSaveFailed(false);
    const attempt = pending.current ?? {
      id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
      kanaId: question[4],
      mode: typed ? "recall" : "recognition",
      answer: value,
      correct: value === question[2],
      at: Date.now(),
    };
    pending.current = attempt;
    try {
      await recordAnswer(attempt);
    } catch {
      setSaveFailed(true);
      return;
    } finally {
      saving.current = false;
    }
    pending.current = null;
    setAnswer(attempt.answer);
    if (!attempt.correct) setMissed([...missed, queue[index]]);
  }

  if (review && !cards.length && !queue.length) return null;
  return (
    <section
      className="nl panel"
      data-dark={data.darkMode}
      aria-label={review ? "Particle review" : "Particle practice"}
    >
      <h2 style={{ marginTop: 0 }}>
        {review ? "Particle review" : "Particle practice"}
      </h2>
      {saveFailed && (
        <p role="alert">
          Couldn’t save your answer.{" "}
          <button onClick={() => choose(pending.current!.answer)}>
            Retry saving
          </button>
        </p>
      )}
      {question ? (
        <>
          <p>
            Question {index + 1} of {queue.length}
          </p>
          <progress
            max={queue.length}
            value={index + (answer ? 1 : 0)}
            aria-label="Round progress"
          />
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
                  disabled={!!answer || saveFailed}
                  autoComplete="off"
                  maxLength={12}
                />
              </label>
              <button disabled={!!answer || saveFailed || !draft.trim()}>
                Check answer
              </button>
            </form>
          ) : (
            <div aria-label="Choose the missing particle" role="group">
              {particleOptions.map((value) => (
                <button
                  key={value}
                  lang="ja"
                  disabled={!!answer || saveFailed}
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
              : review
                ? due.length
                  ? `${due.length} sentences are ready for typed recall.`
                  : `Next particle review: ${new Date(cards[0].dueAt).toLocaleString()}.`
                : `Choose the missing particle in ${particleClinic.length} everyday sentences. Use the English meaning as a clue.`}
          </p>
          {!review && (
            <label style={{ display: "block", marginBottom: 12 }}>
              <input
                type="checkbox"
                checked={typed}
                onChange={(event) => setTyped(event.target.checked)}
              />{" "}
              Type answers from memory
            </label>
          )}
          {retryIndex >= 0 && (
            <a href="/mistakes">Back to the mistake journal</a>
          )}
          {missed.length > 0 && (
            <button onClick={() => start(missed)}>
              Retry missed sentences ({missed.length})
            </button>
          )}
          {review ? (
            due.length > 0 && (
              <button
                onClick={() =>
                  start(
                    due.map((card) =>
                      particleClinic.findIndex(
                        (question) => question[4] === card.id,
                      ),
                    ),
                  )
                }
              >
                Review due particles ({due.length})
              </button>
            )
          ) : (
            <button onClick={() => start(particleClinic.map((_, id) => id))}>
              {queue.length ? "Practice all again" : "Start particle practice"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
