import { useMemo, useState } from "react";
import { Link } from "expo-router";
import { useStudy } from "../study";
import { useReviewQueue } from "../useReviewQueue";
import { activities, dayKey, skillOf } from "./insights";
import { accuracy, forecast, report } from "./retention";
import { download } from "./browser";
import { ToolLink } from "./ui";

type Score = { right: number; total: number };
function Ratio({ name, score }: { name: string; score: Score }) {
  return (
    <div>
      <div className="row spread">
        <span>{name}</span>
        <strong>
          {score.total
            ? accuracy(score) + " · " + score.right + "/" + score.total
            : "No answers"}
        </strong>
      </div>
      {!!score.total && (
        <progress aria-label={name} value={score.right} max={score.total} />
      )}
    </div>
  );
}
export function Memory() {
  const { data } = useStudy();
  const { now } = useReviewQueue(data);
  const [days, setDays] = useState(28);
  const [skill, setSkill] = useState("");
  const history = data.attempts;
  const names = useMemo(
    () => [...new Set(history.filter((a) => a.at <= now).map(skillOf))].sort(),
    [history, now],
  );
  const stats = useMemo(
    () => report(history, now, days, skill),
    [history, now, days, skill],
  );
  const memory = useMemo(
    () => forecast(history, now, skill),
    [history, now, skill],
  );
  const high = Math.max(1, ...memory.labels.map((x) => x.count));
  const { recall, recognition, listening } = stats.modes;
  const entries: [string, Score][] = [
    ["Recognition", recognition],
    ["Recall", recall],
    ["Listening", listening],
    ["First attempt", stats.first],
    ["Repeat attempts", stats.repeat],
    ["After 1 to 6 days", stats.recent],
    ["After 7 days or more", stats.old],
  ];
  const weakest = stats.rows.find((row) => row.score.right < row.score.total);
  const recommendation = weakest
    ? "Revisit " +
      weakest.name.toLowerCase() +
      ". You missed " +
      (weakest.score.total - weakest.score.right) +
      " of " +
      weakest.score.total +
      " answers in this period."
    : !recall.total
      ? "Try a typed answer before revealing the choices."
      : !stats.delayed.total
        ? "Come back to a previous item tomorrow for a delayed recall check."
        : "Try a mix of skills to see which ones stick.";
  function save() {
    const rows = [
      ...entries,
      ...stats.rows.map((r) => [r.name, r.score] as [string, Score]),
      ...stats.rows.map(
        (r) => [r.name + " delayed", r.delayed] as [string, Score],
      ),
    ];
    const csv = [
      "End date,Period,Skill,Measure,Correct,Attempts",
      ...rows.map(([label, score]) =>
        [
          dayKey(new Date(now)),
          days ? days + " days" : "All time",
          skill || "All skills",
          label,
          score.right,
          score.total,
        ].join(","),
      ),
    ].join("\r\n");
    download(
      csv,
      "nihongo-recall-" + dayKey(new Date(now)) + ".csv",
      "text/csv",
    );
  }
  return (
    <div className="stack">
      <section className="panel">
        <div className="row">
          <label className="grow">
            Results period
            <select value={days} onChange={(e) => setDays(+e.target.value)}>
              {[7, 28, 90, 0].map((d) => (
                <option key={d} value={d}>
                  {d ? "Last " + d + " days" : "All time"}
                </option>
              ))}
            </select>
          </label>
          <label className="grow">
            Study skill
            <select value={skill} onChange={(e) => setSkill(e.target.value)}>
              <option value="">All skills</option>
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        {stats.all.total ? (
          <>
            <h2>Recall after a day or more</h2>
            <Ratio name="Delayed recall" score={stats.delayed} />
            <p className="sub">
              A recall answer counts here after at least 24 hours since you last
              answered the same prompt. A quick retry doesn’t count toward this
              score.
            </p>
            <div className="grid">
              <div className="inset">
                <b>{stats.consistent}</b> items with at least two correct
                delayed recalls since the last recall miss in this period.
              </div>
              <div className="inset">
                <b>{stats.hard}</b> items missed at least three times in this
                period.
              </div>
            </div>
            <p>{recommendation}</p>
            <div className="row">
              {weakest && (
                <Link href={activities[weakest.name] ?? "/mistakes"} asChild>
                  <a className="btn primary">Practice {weakest.name}</a>
                </Link>
              )}
              <Link href="/review" asChild>
                <a className="btn">Lesson review</a>
              </Link>
              <ToolLink tool="revision">Study tool review</ToolLink>
            </div>
          </>
        ) : (
          <>
            <h2>No answers in this period</h2>
            <p>
              Finish a practice question or choose a longer period to see your
              results.
            </p>
            <Link href="/learn" asChild>
              <a className="btn primary">Choose a lesson</a>
            </Link>
          </>
        )}
      </section>
      {!!stats.all.total && (
        <>
          <div className="grid">
            <section className="panel">
              <h2>Answer types</h2>
              {entries.slice(0, 3).map(([name, score]) => (
                <Ratio key={name} name={name} score={score} />
              ))}
              <small>
                These modes can cover different questions. Compare the sample
                sizes before drawing conclusions.
              </small>
            </section>
            <section className="panel">
              <h2>Practice history</h2>
              {entries.slice(3).map(([name, score]) => (
                <Ratio key={name} name={name} score={score} />
              ))}
              <small>
                First and repeat attempts include every mode. Time gaps apply to
                recall only.
              </small>
            </section>
          </div>
          <section className="panel">
            <h2>Accuracy by skill</h2>
            {stats.rows.map((r) => (
              <div className="stack" key={r.name}>
                <Ratio name={r.name} score={r.score} />
                <small>
                  {r.ids.size} distinct prompts ·{" "}
                  {r.delayed.total
                    ? accuracy(r.delayed) +
                      " delayed recall across " +
                      r.delayed.total +
                      " answers"
                    : "No delayed recall yet"}
                </small>
              </div>
            ))}
            <button onClick={save}>Download results CSV</button>
          </section>
        </>
      )}
      <section className="panel">
        <h2>Seven-day recall forecast</h2>
        {memory.count ? (
          <>
            <p>
              Based on the full recall history for {skill || "all skills"} ·{" "}
              {memory.count} items · {memory.due} due now
            </p>
            <div className="row">
              <span className="tag">{memory.estimate}% estimated recall</span>
              <span className="tag">
                {memory.stability} days average stability
              </span>
            </div>
            {memory.labels.map((slot, i) => (
              <div className="forecast-day" key={slot.date}>
                <span>
                  {i === 0
                    ? "Today"
                    : new Date(slot.date + "T12:00:00").toLocaleDateString(
                        undefined,
                        { weekday: "short", day: "numeric" },
                      )}
                </span>
                <progress
                  max={high}
                  value={slot.count}
                  aria-label={slot.date + " forecast"}
                />
                <strong>{slot.count}</strong>
              </div>
            ))}
            <details>
              <summary>How the estimate works</summary>
              <p>
                FSRS models the chance of remembering each prompt from your
                recall answers. Stability estimates how many days it takes for
                the chance to drop to 90%. This forecast counts each next review
                once and puts overdue items under Today. It includes old
                prompts, even for decks you removed. Actual queues also check
                what’s still available, recent mistakes and new cards.
              </p>
            </details>
          </>
        ) : (
          <p>
            Try a recall exercise to get your first forecast. Multiple-choice
            and listening answers alone don’t schedule recall here.
          </p>
        )}
        <ToolLink tool="plan">Personal plan</ToolLink>
      </section>
    </div>
  );
}
