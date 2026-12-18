import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useStudy } from "../study";
import { levels, type Level } from "./examBank";
import { units, matchesUnit, objectives, type Unit } from "./tracks";
import { lastTries, shuffled, type Card } from "./cards";
import { useStored, useRecorder, download } from "./browser";
import { AddCard, Voice, ToolLink } from "./ui";
import { Practice } from "./Practice";
import { TypeKana } from "./TypeKana";
import { dayKey } from "./insights";
import { daysTo } from "./examScoring";

function wordCards(u: Unit): Card[] {
  return u.words.map((w, n) => ({
    id: u.id + ":" + n,
    front: w.spelling,
    reading: w.kana,
    back: w.meaning,
    deck: u.level + " vocabulary",
  }));
}
function UnitLesson({
  u,
  practice,
  next,
}: {
  u: Unit;
  practice: (cards: Card[]) => void;
  next?: () => void;
}) {
  const [mode, setMode] = useState("Learn");
  const [picked, arrange] = useState<number[]>([]);
  const [input, type] = useState("");
  const [result, setResult] = useState<boolean>();
  const [hint, reveal] = useState(false);
  const [tokens] = useState(() => {
    const order = shuffled(u.parts.map((_, i) => i));
    return order.every((n, i) => n === i) ? [...order.slice(1), 0] : order;
  });
  const { record, error, saving } = useRecorder();
  const model = u.parts.join("");
  const value =
    mode === "Build" ? picked.map((n) => u.parts[n]).join("") : input;
  function start(name: string) {
    setMode(name);
    arrange([]);
    type("");
    reveal(false);
    setResult(undefined);
  }
  async function grade() {
    if (saving || !value.trim() || result !== undefined) return;
    const ok = matchesUnit(u, value);
    if (
      await record(
        u.id,
        value.trim(),
        ok,
        mode === "Type" ? "recall" : "recognition",
      )
    )
      setResult(ok);
  }
  return (
    <section className="panel">
      <div className="row">
        {["Learn", "Build", "Type"].map((n) => (
          <button
            key={n}
            disabled={saving}
            aria-pressed={mode === n}
            onClick={() => start(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <h2 lang="ja">{u.pattern}</h2>
      {mode === "Learn" ? (
        <>
          <p>{u.guide}</p>
          <div className="inset stack">
            <p className="bigjp" lang="ja">
              {model}
            </p>
            <p lang="ja">{u.kana}</p>
            <p>{u.english}</p>
            <div className="row">
              <Voice text={u.kana} />
              <AddCard
                deck={u.level + " sentences"}
                front={model}
                reading={u.kana}
                back={u.english}
                note={u.guide}
              />
            </div>
          </div>
          <h3>Words for this unit</h3>
          {u.words.map((w) => (
            <div className="stack" key={w.spelling}>
              <div className="row spread">
                <strong lang="ja" className="jp">
                  {w.spelling}
                </strong>
                <span lang="ja">{w.kana}</span>
              </div>
              <p>{w.meaning}</p>
              <div className="row">
                <Voice text={w.kana} />
                <AddCard
                  deck={u.level + " vocabulary"}
                  front={w.spelling}
                  reading={w.kana}
                  back={w.meaning}
                />
              </div>
              <hr className="rule" />
            </div>
          ))}
          <div className="row">
            <button onClick={() => practice(wordCards(u))}>
              Practice 4 words
            </button>
            <button className="primary" onClick={() => start("Build")}>
              Build the sentence
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Recreate the model sentence for this meaning. Other word orders and
            translations may work too.
          </p>
          <h3>{u.english}</h3>
          {mode === "Build" ? (
            <>
              <div className="inset row" aria-label="Your sentence">
                {!picked.length && (
                  <small>Choose the chunks below in order.</small>
                )}
                {picked.map((n, i) => (
                  <button
                    key={n}
                    disabled={saving || result !== undefined}
                    lang="ja"
                    onClick={() =>
                      arrange(picked.filter((_, idx) => i !== idx))
                    }
                  >
                    {u.parts[n]}
                  </button>
                ))}
              </div>
              <div className="row">
                {tokens.map((n) => (
                  <button
                    key={n}
                    lang="ja"
                    disabled={
                      saving || result !== undefined || picked.includes(n)
                    }
                    onClick={() => arrange([...picked, n])}
                  >
                    {u.parts[n]}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <label>
                Your Japanese sentence
                <textarea
                  lang="ja"
                  rows={2}
                  maxLength={200}
                  value={input}
                  disabled={saving || result !== undefined}
                  onChange={(e) => type(e.target.value)}
                />
              </label>
              {result === undefined && <TypeKana value={input} change={type} />}
            </>
          )}
          {result === undefined ? (
            <>
              <div className="row">
                <button
                  className="primary"
                  disabled={
                    saving ||
                    (mode === "Build"
                      ? picked.length !== u.parts.length
                      : !value.trim())
                  }
                  onClick={grade}
                >
                  Check sentence
                </button>
                <button onClick={() => reveal(true)}>Hint</button>
                <button disabled={saving} onClick={() => start(mode)}>
                  Reset
                </button>
              </div>
              {hint && (
                <>
                  <p>{u.guide}</p>
                  <Voice text={u.kana} />
                </>
              )}
            </>
          ) : (
            <>
              <div className="inset stack">
                <strong role="status">
                  {result ? "Matches the model" : "Compare with the model"}
                </strong>
                <p lang="ja" className="jp">
                  {model}
                </p>
                <p>{u.kana}</p>
                <Voice text={u.kana} />
                <p>{u.guide}</p>
              </div>
              <div className="row">
                <button onClick={() => start(mode)}>Try again</button>
                {mode === "Build" && (
                  <button onClick={() => start("Type")}>
                    Type from memory
                  </button>
                )}
                {next && <button onClick={next}>Next unit</button>}
              </div>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function Guided() {
  const { data } = useStudy();
  const { band } = useLocalSearchParams<{ band?: string }>();
  const [preferred, setPreferred] = useStored<Level>("level", "N5");
  const [level, change] = useState(levels.find((v) => v === band) ?? preferred);
  const [profile] = useStored("profile", { name: "" });
  const [examDate] = useStored("examDate", "");
  const [cards, setCards] = useState<Card[]>();

  const [show, certify] = useState(false);
  const latest = lastTries(data.attempts);
  const track = units.filter((u) => u.level === level);
  const pool = track.flatMap(wordCards);
  const ids = objectives(level);
  const done = (key: string) => latest.get(key)?.correct === true;
  const needs = ids.filter((id) => !done(id));
  const score = ids.length - needs.length;
  const next = track.find(
    (u) => !done(u.id) || wordCards(u).some((c) => !done(c.id)),
  );
  function suggest(l: Level) {
    const list = units.filter((u) => u.level === l);
    return (
      list.find((u) => !done(u.id) || wordCards(u).some((c) => !done(c.id))) ??
      list[0]
    ).id;
  }
  const [selection, select] = useState(() => suggest(level));
  const active = track.find((u) => u.id === selection) ?? next ?? track[0];
  const index = track.indexOf(active);
  const phrases = track.filter((u) => done(u.id)).length;
  const words = pool.filter((c) => done(c.id)).length;
  const questions = score - phrases - words;
  const now = new Date();
  const name = profile.name.trim() || "Learner";
  const days = examDate ? daysTo(examDate, now) : undefined;
  const proof = [
    "NihongoLearn · Personal study record",
    name,
    level + " practice path",
    dayKey(now),
    phrases +
      " of 5 sentences · " +
      words +
      " of 20 word cards · " +
      questions +
      " of 16 practice questions",
    "Latest answers on this browser. This is an unofficial learning record. It does not certify JLPT proficiency.",
  ].join("\n");
  if (show)
    return (
      <section className="panel achievement">
        <span className="seal" lang="ja">
          学
        </span>
        <span className="overline">NihongoLearn · Unofficial record</span>
        <h2>
          {!needs.length ? "Practice path completed" : "Practice in progress"}
        </h2>
        <p className="bigjp">{name}</p>
        <strong>
          {level} study path · {dayKey(now)}
        </strong>
        <p>
          {phrases} of 5 sentences · {words} of 20 word cards · {questions} of
          16 practice questions
        </p>
        <p>
          Based on the latest answers saved in this browser. This personal study
          record does not certify JLPT proficiency.
        </p>
        <div className="row">
          <button onClick={() => window.print()}>Print record</button>
          <button
            onClick={() => download(proof, "nihongo-" + level + "-study.txt")}
          >
            Save record
          </button>
          <button onClick={() => certify(false)}>Back to path</button>
        </div>
      </section>
    );
  if (cards)
    return (
      <Practice
        pool={cards}
        initialMode="Choose"
        onClose={() => setCards(undefined)}
      />
    );
  return (
    <div className="stack">
      <div className="panel">
        <div className="row">
          {levels.map((l) => (
            <button
              key={l}
              aria-pressed={l === level}
              onClick={() => {
                change(l);
                setPreferred(l);
                select(suggest(l));
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <p>
          Five short units per band, from a worked example to a sentence you can
          produce yourself. These are sample paths for unofficial practice.
        </p>
        <div className="row spread">
          <h2>{level} path</h2>
          <ToolLink tool="guide" params={{ band: level }}>
            Study the {level} guide
          </ToolLink>
          <ToolLink tool="course" params={{ band: level }}>
            Open {level} course
          </ToolLink>
          <strong>
            {score} / {ids.length} correct
          </strong>
        </div>
        <progress aria-label="Path progress" value={score} max={ids.length} />
        <small>
          Sentences {phrases}/5 · Vocabulary {words}/20 · Test questions{" "}
          {questions}/16
        </small>
        {days !== undefined && days > 0 && needs.length > 0 && (
          <p>
            To cover the remaining items by {examDate}, aim for{" "}
            {Math.ceil(needs.length / days)} per day. Start with{" "}
            {next?.pattern ?? "the practice questions"}.
          </p>
        )}
        <div className="row">
          <button onClick={() => setCards(pool)}>Practice 20 words</button>
          {pool.some((c) => latest.get(c.id)?.correct === false) && (
            <button
              onClick={() =>
                setCards(
                  pool.filter((c) => latest.get(c.id)?.correct === false),
                )
              }
            >
              Retry missed words
            </button>
          )}
          <button onClick={() => certify(true)}>
            {needs.length ? "View study record" : "View completion record"}
          </button>
        </div>
        <label>
          Choose a unit
          <select value={active.id} onChange={(e) => select(e.target.value)}>
            {track.map((u, i) => (
              <option key={u.id} value={u.id}>
                {i + 1}. {u.pattern} ·{" "}
                {Number(done(u.id)) +
                  wordCards(u).filter((c) => done(c.id)).length}
                /5
              </option>
            ))}
          </select>
        </label>
      </div>
      <UnitLesson
        key={active.id}
        u={active}
        practice={setCards}
        next={index < 4 ? () => select(track[index + 1].id) : undefined}
      />
      <div className="panel">
        <h2>Continue {level}</h2>
        <div className="row">
          <ToolLink tool="kanji" params={{ band: level.slice(1) }}>
            Study {level} kanji
          </ToolLink>
          <ToolLink tool="reader" params={{ band: level }}>
            Read a {level} passage
          </ToolLink>
          <ToolLink tool="exam" params={{ band: level }} primary>
            Practice {level} test
          </ToolLink>
        </div>
      </div>
    </div>
  );
}
