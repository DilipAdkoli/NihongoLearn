import { TypeKana } from "./TypeKana";
import { useState } from "react";
import { useStudy } from "../study";
import { useRecorder } from "./browser";
import { clean, lastTries, shuffled } from "./cards";
import { AddCard, Voice } from "./ui";
import {
  paradigms,
  formOrder,
  forms,
  explain,
  groups,
  type ParadigmEntry,
  type Form,
} from "./inflections";
type Drill = { entry: ParadigmEntry; form: Form; id: string };
function exercises(entries: ParadigmEntry[], target: string): Drill[] {
  return entries.flatMap((entry) =>
    formOrder
      .filter((f) => entry.written[f] && (!target || f === target))
      .map((form) => ({ entry, form, id: "verb:" + entry.base + ":" + form })),
  );
}
export function Conjugation() {
  const { data } = useStudy();
  const [group, select] = useState("");
  const [term, search] = useState("");
  const [target, setTarget] = useState("");
  const [chosen, setChosen] = useState("");
  const [drill, begin] = useState<Drill[]>([]);
  const [index, move] = useState(0);
  const [misses, setMisses] = useState<Drill[]>([]);
  const [guess, setGuess] = useState("");
  const [outcome, mark] = useState<boolean>();
  const recorder = useRecorder();
  const [hint, setHint] = useState(false);
  const query = clean(term);
  const pool = paradigms.filter(
    (e) =>
      (!group || group === e.group) &&
      [
        e.base,
        e.kana,
        e.meaning,
        ...Object.values(e.written),
        ...Object.values(e.readings),
      ].some((v) => clean(v).includes(query)),
  );
  const entry = pool.find((e) => e.base === chosen) ?? pool[0];
  const drills = exercises(pool, target);
  const prior = lastTries(data.attempts);
  const weak = drills.filter((d) => prior.get(d.id)?.correct === false);
  function start(items: Drill[]) {
    begin(shuffled(items).slice(0, 10));
    move(0);
    mark(undefined);
    setGuess("");
    setHint(false);
    setMisses([]);
  }
  const step = drill[index];
  if (drill.length && !step)
    return (
      <div className="panel">
        <span className="overline">Round complete</span>
        <h2>
          {drill.length - misses.length} of {drill.length} correct
        </h2>
        {misses.map((d) => (
          <p key={d.id}>
            {d.entry.base} · {forms[d.form]} → {d.entry.written[d.form]} (
            {d.entry.readings[d.form]})
          </p>
        ))}
        <div className="row">
          {!!misses.length && (
            <button className="primary" onClick={() => start(misses)}>
              Practice misses
            </button>
          )}
          <button onClick={() => start(drills)}>New round</button>
          <button onClick={() => start([])}>Reference</button>
        </div>
      </div>
    );
  if (step) {
    const { entry: e, form: f } = step;
    const written = e.written[f]!,
      reading = e.readings[f]!;
    async function grade(giveUp: boolean) {
      if (recorder.saving || outcome !== undefined) return;
      const correct =
        !giveUp && [written, reading].some((v) => clean(v) === clean(guess));
      if (
        !(await recorder.record(
          step.id,
          giveUp ? "—" : guess.trim(),
          correct,
          "recall",
        ))
      )
        return;
      if (!correct) setMisses([...misses, step]);
      mark(correct);
    }
    return (
      <div className="panel">
        <div className="row spread">
          <span className="overline">
            Form {index + 1} of {drill.length}
          </span>
          <button onClick={() => start([])}>End round</button>
        </div>
        <progress
          aria-label="Round progress"
          max={drill.length}
          value={index + Number(outcome !== undefined)}
        />
        <h2>{forms[f]}</h2>
        <span className="bigjp" lang="ja">
          {e.base}
        </span>
        <p>
          {e.kana} · {e.meaning} · {e.group}
        </p>
        {outcome === undefined ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (guess.trim()) void grade(false);
            }}
          >
            <label>
              Type the form in kanji or kana
              <input
                autoComplete="off"
                lang="ja"
                maxLength={48}
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
              />
            </label>
            <TypeKana value={guess} change={setGuess} />
            <div className="row">
              <button
                className="primary"
                disabled={recorder.saving || !guess.trim()}
              >
                Check form
              </button>
              <button type="button" onClick={() => setHint(true)}>
                Hint
              </button>
              <button
                type="button"
                disabled={recorder.saving}
                onClick={() => void grade(true)}
              >
                Show answer
              </button>
            </div>
            {hint && (
              <p>
                {explain(e, f)} Use the ending in the reference table. The
                answer has {reading.length} kana.
              </p>
            )}
          </form>
        ) : (
          <>
            <div role="status" className="inset stack">
              <strong>{outcome ? "Correct" : "Compare the form"}</strong>
              {guess && !outcome && <p>Your answer · {guess}</p>}
              <p className="jp" lang="ja">
                {written} · {reading}
              </p>
              <p>{explain(e, f)}</p>
              <Voice text={reading} />
            </div>
            <div className="row">
              <button
                className="primary"
                onClick={() => {
                  move(index + 1);
                  mark(undefined);
                  setGuess("");
                  setHint(false);
                }}
              >
                {index + 1 === drill.length ? "See score" : "Next form"}
              </button>
              <AddCard
                deck="Conjugation"
                front={written}
                reading={reading}
                back={forms[f] + " · " + e.meaning}
                note={e.base}
              />
            </div>
          </>
        )}
        {recorder.error && <p role="alert">{recorder.error}</p>}
      </div>
    );
  }
  return (
    <div className="stack">
      <div className="panel">
        <div className="row">
          <label className="grow">
            Word group
            <select
              value={group}
              onChange={(e) => {
                select(e.target.value);
                setTarget("");
              }}
            >
              <option value="">All groups</option>
              {groups.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="grow">
            Practice form
            <select value={target} onChange={(e) => setTarget(e.target.value)}>
              <option value="">All forms</option>
              {formOrder.map((f) => (
                <option key={f} value={f}>
                  {forms[f]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Find a word or form
          <input
            type="search"
            value={term}
            onChange={(e) => {
              search(e.target.value);
              setChosen("");
            }}
            placeholder="飲んだ, のむ, drink…"
          />
        </label>
        <div className="row">
          <button
            className="primary"
            disabled={!drills.length}
            onClick={() => start(drills)}
          >
            Practice {Math.min(10, drills.length)}{" "}
            {drills.length === 1 ? "form" : "forms"}
          </button>
          {weak.length > 0 && (
            <button onClick={() => start(weak)}>
              Review misses ({weak.length})
            </button>
          )}
          <small>
            {pool.length} words ·{" "}
            {drills.filter((d) => prior.get(d.id)?.correct).length} /{" "}
            {drills.length} forms correct
          </small>
        </div>
        {!drills.length && (
          <p>No matching forms. Try another group, form or keyword.</p>
        )}
        <details>
          <summary>How to practice</summary>
          <p>
            Choose a group or find a single word. Change the dictionary form
            into the requested Japanese form. We check the standard forms listed
            here. Other natural phrasings are possible. Practice covers the
            shape of a form. Whether it fits a sentence depends on context.
          </p>
        </details>
      </div>
      {entry && (
        <section className="panel">
          <h2>Conjugation table</h2>
          <label>
            Reference word
            <select
              value={entry.base}
              onChange={(e) => setChosen(e.target.value)}
            >
              {pool.map((e) => (
                <option key={e.base} value={e.base}>
                  {e.base} · {e.kana} · {e.meaning}
                </option>
              ))}
            </select>
          </label>
          <div className="row spread">
            <span className="tag">{entry.group}</span>
            <Voice text={entry.kana} />
          </div>
          {exercises([entry], target).map(({ form: f }) => (
            <details key={f} className="form-line">
              <summary>
                {forms[f]} ·{" "}
                <span className="jp" lang="ja">
                  {entry.written[f]}
                </span>
              </summary>
              <div className="stack">
                <p lang="ja">{entry.readings[f]}</p>
                <p>{explain(entry, f)}</p>
                <div className="row">
                  <Voice text={entry.readings[f]!} />
                  <AddCard
                    deck="Conjugation"
                    front={entry.written[f]!}
                    reading={entry.readings[f]!}
                    back={forms[f] + " · " + entry.meaning}
                    note={entry.base}
                  />
                </div>
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  );
}
