import { TypeKana } from "./TypeKana";
import { useEffect, useRef, useState } from "react";
import { useRecorder, useSpeech, uniqueId } from "./browser";
import {
  answerMatches,
  shuffled,
  uniqueCards,
  type Card,
  type Mode,
  type Result,
} from "./cards";
import { Voice } from "./ui";

function SentenceSources({ items }: { items: Card[] }) {
  const credits = [
    ...new Set(
      items.flatMap((c) => (c.note?.startsWith("Tatoeba #") ? [c.note] : [])),
    ),
  ];
  if (!credits.length) return null;
  return (
    <details>
      <summary>Sentence credits · Tatoeba</summary>
      {credits.map((credit) => (
        <p key={credit}>
          <small>{credit}</small>
        </p>
      ))}
      <a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a>
    </details>
  );
}
type Round = { cards: Card[]; mode: Mode; limit: number };
type Props = { pool: Card[]; onClose: () => void; initialMode?: Mode };

export function Practice({ pool, onClose, initialMode = "Recall" }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [size, setSize] = useState(10);
  const [limit, setLimit] = useState(0);
  const [round, setRound] = useState<Round>();
  const [cycle, setCycle] = useState(0);
  function start(cards: Card[], selected: Mode) {
    setRound({
      cards: shuffled(cards).slice(0, selected === "Match" ? 6 : size),
      mode: selected,
      limit,
    });
    setCycle((v) => v + 1);
  }
  if (round)
    return (
      <RoundView
        key={cycle}
        round={round}
        pool={pool}
        onClose={onClose}
        restart={start}
      />
    );
  const choices: Mode[] = [
    "Recall",
    "Flashcards",
    "Choose",
    "True or false",
    "Listen",
    "Match",
  ];
  const distinct = uniqueCards(pool);
  const needsPairs =
    mode === "Match" ||
    mode === "True or false" ||
    mode === "Choose" ||
    mode === "Listen";
  const available = needsPairs ? distinct : pool;
  return (
    <section className="panel">
      <div className="row spread">
        <h2>Practice round</h2>
        <button onClick={onClose}>Back</button>
      </div>
      <div className="row">
        {choices.map((choice) => (
          <button
            key={choice}
            aria-pressed={mode === choice}
            onClick={() => setMode(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <div className="grid">
        {mode !== "Match" && (
          <label>
            Round size
            <select value={size} onChange={(e) => setSize(+e.target.value)}>
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n} cards
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Time limit
          <select value={limit} onChange={(e) => setLimit(+e.target.value)}>
            {[0, 60, 180, 300].map((n) => (
              <option key={n} value={n}>
                {n ? n / 60 + " min" : "Untimed"}
              </option>
            ))}
          </select>
        </label>
      </div>
      {needsPairs && available.length < 2 ? (
        <p>Choose a set with at least two different prompts and meanings.</p>
      ) : (
        <button
          className="primary"
          disabled={!available.length}
          onClick={() => start(available, mode)}
        >
          Start {Math.min(available.length, mode === "Match" ? 6 : size)} cards
        </button>
      )}
    </section>
  );
}

function RoundView({
  round,
  pool,
  onClose,
  restart,
}: {
  round: Round;
  pool: Card[];
  onClose: () => void;
  restart: (cards: Card[], mode: Mode) => void;
}) {
  const { cards, mode, limit } = round;
  const [deadline] = useState(() => Date.now() + limit * 1000);
  const [left, setLeft] = useState(limit);
  const [answers, setAnswers] = useState<Result[]>([]);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [reveal, setReveal] = useState(false);
  const [selected, setSelected] = useState<Card>();
  const [rightOrder] = useState(() => shuffled(cards));
  const [id] = useState(uniqueId);
  const [questions] = useState(() =>
    cards.map((c) => {
      const alternatives = shuffled(
        uniqueCards(
          pool.filter((o) => o.front !== c.front && o.back !== c.back),
        ),
      ).slice(0, 3);
      return {
        options: shuffled([c, ...alternatives]),
        claim: Math.random() < 0.5 ? c : (alternatives[0] ?? c),
      };
    }),
  );
  const { record, saving, error } = useRecorder();
  const lock = useRef(false);
  const audio = useSpeech();
  const pairing = mode === "Match";
  const [paired, setPaired] = useState<string[]>([]);
  const finished = pairing
    ? paired.length === cards.length
    : index >= cards.length;
  const expired = limit > 0 && left === 0;
  const card = cards[index];
  const result = answers[index];
  useEffect(() => {
    if (!limit || finished || expired) return;
    const tick = () =>
      setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [deadline, limit, finished, expired]);
  async function submit(response: string, correct: boolean, subject = card) {
    if (
      lock.current ||
      (!pairing && result) ||
      expired ||
      (limit && Date.now() >= deadline)
    )
      return;
    lock.current = true;
    const saved = await record(
      subject.id,
      response,
      correct,
      mode === "Recall"
        ? "recall"
        : mode === "Listen"
          ? "listening"
          : "recognition",
      id + "-" + answers.length,
    );
    lock.current = false;
    if (!saved) return;
    setAnswers((old) => [...old, { card: subject, correct, response }]);
    if (pairing) {
      if (correct) setPaired((prev) => [...prev, subject.id]);
      setSelected(undefined);
    }
    audio.stop();
  }
  function next() {
    audio.stop();
    setIndex(index + 1);
    setTyped("");
    setReveal(false);
  }
  if (finished || expired) {
    const missed = cards.filter(
      (c) =>
        answers.some((a) => a.card.id === c.id && !a.correct) ||
        !answers.some((a) => a.card.id === c.id),
    );
    return (
      <div className="panel">
        <h2>{expired && !finished ? "Time’s up" : "Round complete"}</h2>
        <p>
          {cards.length - missed.length} of {cards.length} correct on the first
          try.
        </p>
        {missed.map((c) => (
          <div key={c.id}>
            <strong lang="ja">{c.front}</strong> {c.reading} · {c.back}
          </div>
        ))}
        <SentenceSources items={missed} />
        <div className="row">
          {missed.length > 0 && (
            <button
              className="primary"
              onClick={() => restart(missed, "Recall")}
            >
              Retry missed cards ({missed.length})
            </button>
          )}
          <button onClick={() => restart(cards, mode)}>Play again</button>
          <button onClick={onClose}>Finish</button>
        </div>
      </div>
    );
  }
  const progress = pairing ? paired.length : answers.length;
  return (
    <section className="panel">
      <div className="row spread">
        <strong>
          {mode} · {progress}/{cards.length}
        </strong>
        {limit > 0 && <span role="timer">{left}s left</span>}
        <button onClick={onClose}>End round</button>
      </div>
      <progress
        aria-label="Round progress"
        value={progress}
        max={cards.length}
      />
      <SentenceSources
        items={
          pairing
            ? cards
            : mode === "Choose" || mode === "Listen"
              ? questions[index].options
              : mode === "True or false"
                ? [card, questions[index].claim]
                : [card]
        }
      />
      {pairing ? (
        <>
          <p>Select a Japanese card and its meaning.</p>
          <div className="pairs">
            {cards.map((c, i) => (
              <div key={c.id} className="pair">
                <button
                  lang="ja"
                  aria-pressed={c === selected}
                  disabled={saving || paired.includes(c.id)}
                  onClick={() => setSelected(c)}
                >
                  {c.front}
                </button>
                <button
                  disabled={
                    saving || !selected || paired.includes(rightOrder[i].id)
                  }
                  onClick={() =>
                    selected &&
                    submit(
                      rightOrder[i].back,
                      rightOrder[i].id === selected.id,
                      selected,
                    )
                  }
                >
                  {rightOrder[i].back}
                </button>
              </div>
            ))}
          </div>
          <p role="status">
            {answers.length
              ? answers.at(-1)?.correct
                ? "Match!"
                : "Try that pair again."
              : ""}
          </p>
        </>
      ) : (
        <>
          {mode === "Recall" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (typed.trim()) submit(typed, answerMatches(card, typed));
              }}
            >
              <h2>{card.back}</h2>

              <label>
                Type the Japanese word or reading
                <input
                  disabled={saving || !!result}
                  value={typed}
                  maxLength={500}
                  lang="ja"
                  onChange={(e) => setTyped(e.target.value)}
                  autoComplete="off"
                />
              </label>
              {!result && <TypeKana value={typed} change={setTyped} />}
              {!result && (
                <button className="primary" disabled={saving || !typed.trim()}>
                  Check
                </button>
              )}
            </form>
          ) : mode === "Listen" ? (
            <div className="row">
              <button onClick={() => audio.speak(card.reading || card.front)}>
                Play prompt
              </button>
              <button
                onClick={() => audio.speak(card.reading || card.front, 0.65)}
              >
                Slow
              </button>
              {audio.error && (
                <p role="alert">
                  {audio.error} <span lang="ja">{card.front}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="bigjp" lang="ja">
              {card.front}
            </p>
          )}
          {mode === "Flashcards" &&
            !result &&
            (reveal ? (
              <>
                <p>
                  {card.reading} · {card.back}
                </p>
                <div className="row">
                  <button
                    disabled={saving}
                    onClick={() => submit("Again", false)}
                  >
                    Again
                  </button>
                  <button
                    className="primary"
                    disabled={saving}
                    onClick={() => submit("Remembered", true)}
                  >
                    I remembered
                  </button>
                </div>
              </>
            ) : (
              <button className="primary" onClick={() => setReveal(true)}>
                Reveal answer
              </button>
            ))}
          {(mode === "Choose" || mode === "Listen") && (
            <div className="choices">
              {questions[index].options.map((option) => (
                <button
                  disabled={saving || !!result}
                  key={option.id}
                  className={
                    result
                      ? option.id === card.id
                        ? "right"
                        : option.back === result.response
                          ? "miss"
                          : ""
                      : ""
                  }
                  onClick={() => submit(option.back, option.id === card.id)}
                >
                  {option.back}
                </button>
              ))}
            </div>
          )}
          {mode === "True or false" && (
            <>
              <p>Does it mean “{questions[index].claim.back}”?</p>
              <div className="row">
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    disabled={saving || !!result}
                    onClick={() =>
                      submit(
                        String(v),
                        v === (questions[index].claim.id === card.id),
                      )
                    }
                  >
                    {v ? "True" : "False"}
                  </button>
                ))}
              </div>
            </>
          )}
          {result && (
            <>
              <div className="inset stack" aria-live="polite">
                <strong>
                  {result.correct ? "Correct" : "Review this card"}
                </strong>
                <p>
                  <span lang="ja">
                    {card.front}{" "}
                    {card.reading !== card.front ? card.reading : ""}
                  </span>{" "}
                  · {card.back}
                </p>
                {card.note && <small>{card.note}</small>}
                <Voice text={card.reading || card.front} />
              </div>
              <button className="primary" onClick={next}>
                {index + 1 === cards.length ? "See results" : "Next card"}
              </button>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
