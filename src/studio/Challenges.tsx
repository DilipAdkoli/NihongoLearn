import { useState, useEffect, useMemo } from "react";
import { useStudy } from "../study";
import { useReviewQueue } from "../useReviewQueue";
import { culture, type Exercise } from "./culture";
import { bank, quest, progress, type Period, type Score } from "./quests";
import { lastTries, shuffled } from "./cards";
import { useRecorder, download } from "./browser";
import { Voice, ToolLink } from "./ui";

type Round = {
  title: string;
  key?: string;
  items: Exercise[];
  prior: Score[];
  deadline?: number;
};
export function Quiz({
  exitLabel = "All challenges",
  round,
  close,
  repeat,
}: {
  exitLabel?: string;
  round: Round;
  close: () => void;
  repeat: (items: Exercise[]) => void;
}) {
  const [scores, save] = useState(round.prior);
  const [show, setShow] = useState(false);
  const [now, setTime] = useState(Date.now);
  const { record, saving, error } = useRecorder();
  const index = scores.length - Number(show);
  const item = round.items[index];
  const last = scores.at(-1);
  const options = useMemo(() => shuffled(item?.choices ?? []), [item]);
  const remaining = round.deadline
    ? Math.max(0, Math.ceil((round.deadline - now) / 1000))
    : undefined;
  const finished = !item || remaining === 0;
  const correct = scores.filter((s) => s.correct).length;
  useEffect(() => {
    if (!round.deadline || finished) return;
    const timer = setInterval(() => setTime(Date.now()), 200);
    return () => clearInterval(timer);
  }, [finished, round.deadline]);
  async function choose(response: string) {
    if (
      show ||
      saving ||
      !item ||
      (round.deadline && Date.now() >= round.deadline)
    )
      return;
    const right = response === item.answer;
    const id = round.key ? "quest:" + round.key + ":" + item.id : undefined;
    if (await record(item.id, response, right, "recognition", id)) {
      save([...scores, { item, correct: right, response }]);
      setShow(!round.deadline);
    }
  }
  if (finished) {
    const errors = scores.filter((r) => !r.correct);
    return (
      <section className="panel">
        <span className="overline">
          {remaining === 0 ? "Time’s up" : round.title}
        </span>
        <h2>
          {correct} of {scores.length} answered correctly
        </h2>
        <p>
          {scores.length} answered · {round.items.length - scores.length} left
        </p>
        <div className="row">
          {!!errors.length && (
            <button
              className="primary"
              onClick={() => repeat(errors.map((v) => v.item))}
            >
              Practice misses
            </button>
          )}
          <button onClick={close}>{exitLabel}</button>
          <button
            onClick={() =>
              download(
                [
                  round.title,
                  correct + " of " + scores.length + " correct",
                  ...scores.map((s) =>
                    [
                      s.item.stem,
                      s.item.prompt,
                      "Your reply · " + s.response,
                      "Key · " + s.item.answer,
                      s.item.feedback,
                    ].join("\n"),
                  ),
                ].join("\n\n"),
                "challenge-review.txt",
              )
            }
          >
            Download results
          </button>
        </div>
        {scores.map((s) => (
          <div className="inset stack" key={s.item.id}>
            <strong>
              {s.correct ? "✓ Correct" : "Try again"} · {s.item.skill}
            </strong>
            <p className="jp" lang="ja">
              {s.item.stem}
            </p>
            <p>{s.item.prompt}</p>
            {!s.correct && <p>You chose {s.response}</p>}
            <strong>{s.item.answer}</strong>
            <p>{s.item.feedback}</p>
          </div>
        ))}
      </section>
    );
  }
  return (
    <section className="panel">
      <div className="row spread">
        <span className="overline">{round.title}</span>
        <button disabled={saving} onClick={close}>
          {round.key ? "Save and exit" : "End round"}
        </button>
      </div>
      <progress
        max={round.items.length}
        value={scores.length}
        aria-label="Completed questions"
      />
      <div className="row spread">
        <span className="tag">{item.skill}</span>
        <span>
          {index + 1} / {round.items.length}
          {remaining !== undefined ? " · " + remaining + "s" : ""}
        </span>
      </div>
      <p className="jp" lang="ja">
        {item.stem}
      </p>
      {(item.id.startsWith("culture:") || item.id.startsWith("pack:")) && (
        <Voice text={item.stem} />
      )}
      <h3>{item.prompt}</h3>
      <div className="choices">
        {options.map((o) => (
          <button
            key={o}
            disabled={saving || show}
            className={
              !show
                ? ""
                : o === item.answer
                  ? "right"
                  : o === last?.response
                    ? "miss"
                    : ""
            }
            onClick={() => void choose(o)}
          >
            {o}
          </button>
        ))}
      </div>
      {show && (
        <>
          <div role="status" className="inset stack">
            <strong>
              {last?.correct ? "Correct" : "Answer · " + item.answer}
            </strong>
            <p>{item.feedback}</p>
          </div>
          <button className="primary" onClick={() => setShow(false)}>
            {scores.length === round.items.length ? "See results" : "Next"}
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function Challenges() {
  const { data } = useStudy();
  const { now } = useReviewQueue(data);
  const [round, play] = useState<Round>();
  const [session, setSession] = useState(0);
  const latest = lastTries(data.attempts);
  const missed = bank.filter((q) => latest.get(q.id)?.correct === false);
  function practice(items: Exercise[], title = "Review", speed = false) {
    setSession(session + 1);
    play({
      title,
      items: shuffled(items),
      prior: [],
      deadline: speed ? Date.now() + 60000 : undefined,
    });
  }
  if (round)
    return (
      <Quiz
        key={session}
        round={round}
        close={() => play(undefined)}
        repeat={(items) => practice(items)}
      />
    );
  const dates: Period[] = ["Daily", "Weekly"];
  return (
    <div className="stack">
      <ToolLink tool="rooms">Play with friends</ToolLink>
      <div className="grid">
        {dates.map((period) => {
          const { key, items } = quest(period, new Date(now));
          const prior = progress(key, items, data.attempts);
          return (
            <section className="panel" key={period}>
              <span className="overline">
                {period === "Daily" ? "Today" : "Week of " + key.slice(7)}
              </span>
              <h2>{period} challenge</h2>
              <p>
                {prior.length} of {items.length} answered ·{" "}
                {prior.filter((s) => s.correct).length} correct
              </p>
              <progress
                max={items.length}
                value={prior.length}
                aria-label={period + " challenge"}
              />
              <button
                className="primary"
                onClick={() =>
                  play({ key, items, prior, title: period + " challenge" })
                }
              >
                {prior.length === items.length
                  ? "Review"
                  : prior.length
                    ? "Resume"
                    : "Start"}{" "}
                {period.toLowerCase()} challenge
              </button>
            </section>
          );
        })}
      </div>
      <section className="panel">
        <h2>Mixed practice</h2>
        <p>
          Mix grammar, particles, conversation and culture. Your first answers
          count toward daily and weekly results. Retry missed questions
          separately.
        </p>
        <div className="row">
          <button
            onClick={() =>
              practice(shuffled(bank).slice(0, 10), "Mixed practice")
            }
          >
            Practice 10
          </button>
          <button onClick={() => practice(bank, "One-minute sprint", true)}>
            60-second sprint
          </button>
          {missed.length > 0 && (
            <button onClick={() => practice(missed.slice(0, 20))}>
              Review misses ({Math.min(20, missed.length)})
            </button>
          )}
        </div>
        <small>The sprint starts immediately. Feedback comes at the end.</small>
      </section>
      <section className="panel">
        <h2>Culture and everyday language</h2>
        <p>
          Read signs, choose the right register and recognize common
          expressions. The examples describe specific situations. Language
          varies by speaker and setting.
        </p>
        {[...new Set(culture.map((c) => c.skill))].map((theme) => {
          const items = culture.filter((c) => c.skill === theme);
          return (
            <div key={theme} className="inset stack">
              <div className="row spread">
                <strong>{theme}</strong>
                <small>
                  {items.filter((q) => latest.get(q.id)?.correct).length} /{" "}
                  {items.length} correct
                </small>
              </div>
              <div className="row">
                <button onClick={() => practice(items, theme)}>
                  Practice {theme.toLowerCase()}
                </button>
              </div>
              <details>
                <summary>Examples and notes</summary>
                <div className="stack">
                  {items.map((q) => (
                    <div key={q.id}>
                      <span className="jp" lang="ja">
                        {q.stem}
                      </span>
                      <p>{q.feedback}</p>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          );
        })}
        <ToolLink tool="speak">Try a roleplay</ToolLink>
      </section>
    </div>
  );
}
