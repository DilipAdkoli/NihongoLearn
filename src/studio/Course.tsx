import { useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useStudy } from "../study";
import { levels, type Level } from "./examBank";
import { useStored, useRecorder } from "./browser";
import { clean, lastTries, shuffled, type Mode } from "./cards";
import { Voice, AddCard, ToolLink, useData } from "./ui";
import { Practice } from "./Practice";
import { TypeKana } from "./TypeKana";
import { Credits } from "./Reference";
import {
  areas,
  distribute,
  materials,
  type Area,
  type Exercise,
  type Kanji,
  type Corpus,
} from "./course";

function Grammar({ items, close }: { items: Exercise[]; close: () => void }) {
  const [round, change] = useState(() => shuffled(items)),
    [i, move] = useState(0),
    [input, edit] = useState(""),
    [hint, give] = useState(0),
    [result, set] = useState<boolean>(),
    [missed, mark] = useState<Exercise[]>([]);
  const { record, saving, error } = useRecorder();
  const q = round[i];
  function next(n: number) {
    move(n);
    edit("");
    give(0);
    set(undefined);
  }
  if (!q)
    return (
      <section className="panel">
        <h2>
          {round.length - missed.length} of {round.length} correct
        </h2>
        {!!missed.length && (
          <button
            className="primary"
            onClick={() => {
              change(missed);
              mark([]);
              next(0);
            }}
          >
            Repeat missed patterns
          </button>
        )}
        <button onClick={close}>Back to course</button>
      </section>
    );
  async function check(skip: boolean) {
    if (saving || result !== undefined) return;
    const ok = !skip && clean(input) === clean(q.front);
    if (
      await record(q.id, skip ? "" : input, ok, hint ? "recognition" : "recall")
    ) {
      set(ok);
      if (!ok) mark([...missed, q]);
    }
  }
  return (
    <section className="panel">
      <div className="row spread">
        <strong>
          Pattern {i + 1} of {round.length}
        </strong>
        <button onClick={close}>Back to course</button>
      </div>
      <progress
        aria-label="Patterns answered"
        max={round.length}
        value={i + Number(result !== undefined)}
      />
      <p lang="ja" className="bigjp">
        {result === undefined ? q.stem : q.model}
      </p>
      <p>{q.back}</p>
      {result === undefined ? (
        <>
          <label>
            Fill the gap in kana
            <input
              autoCapitalize="none"
              maxLength={80}
              value={input}
              onChange={(e) => edit(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.nativeEvent.isComposing &&
                  input.trim()
                )
                  void check(false);
              }}
            />
          </label>
          <TypeKana value={input} change={edit} />
          {hint > 0 && (
            <p className="inset">
              {q.note}{" "}
              {hint === 2 &&
                " · " + q.front.slice(0, 1) + "＿".repeat(q.front.length - 1)}
            </p>
          )}
          <div className="row">
            <button
              className="primary"
              disabled={!input.trim() || saving}
              onClick={() => check(false)}
            >
              Check gap
            </button>
            {hint < 2 && (
              <button onClick={() => give(hint + 1)}>
                {hint ? "First kana" : "Hint"}
              </button>
            )}
            <button disabled={saving} onClick={() => check(true)}>
              Show answer
            </button>
          </div>
          <small>
            Match the lesson’s wording. Other natural phrases may fit too.
          </small>
        </>
      ) : (
        <>
          <div role="status" className="inset stack">
            <strong>{result ? "Correct" : "Model ending · " + q.front}</strong>
            {!result && input && <span>You wrote {input}</span>}
            <p>{q.note}</p>
            <Voice text={q.model!} />
          </div>
          <button className="primary" onClick={() => next(i + 1)}>
            {i === round.length - 1 ? "See results" : "Next pattern"}
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function Course() {
  const { band, area } = useLocalSearchParams<{
    band?: string;
    area?: string;
  }>();
  const [preferred, storeLevel] = useStored<Level>("level", "N5");
  const [level, pick] = useState<Level>(
    levels.find((l) => l === band) ?? preferred,
  );
  const [section, switchTo] = useState<Area>(
    areas.find((a) => a === area) ?? "Grammar",
  );
  const { data } = useStudy();
  const [corpus, status] = useData<Corpus>("course");
  const [chars, loading] = useData<Kanji[]>("kanji");
  const [chosen, choose] = useState<number>(),
    [round, start] = useState<{ pool: Exercise[]; mode: Mode }>(),
    [query, search] = useState("");
  const latest = useMemo(() => lastTries(data.attempts), [data.attempts]);
  const all = useMemo(
    () => (corpus && chars ? materials(corpus, level, chars) : undefined),
    [corpus, level, chars],
  );
  const list = all?.[section] ?? [];
  const pool = useMemo(
    () =>
      query.trim()
        ? list.filter((c) =>
            clean(
              [c.model ?? c.front, c.reading, c.back, c.note].join(" "),
            ).includes(clean(query)),
          )
        : list,
    [query, list],
  );
  const blocks = useMemo(() => distribute(pool), [pool]);
  if (!all)
    return <section className="panel">{!corpus ? status : loading}</section>;
  const done = (c: Exercise) => latest.get(c.id)?.correct === true;
  const next = blocks.findIndex((b) => !b.every(done));
  const index = chosen ?? Math.max(next, 0);
  const block = blocks[index] ?? [];
  const missed = list.filter((c) => latest.get(c.id)?.correct === false);
  const close = () => start(undefined);
  if (round)
    return section === "Grammar" ? (
      <Grammar items={round.pool} close={close} />
    ) : (
      <Practice initialMode={round.mode} pool={round.pool} onClose={close} />
    );
  const change = (l: Level, a: Area) => {
    pick(l);
    storeLevel(l);
    switchTo(a);
    choose(undefined);
    search("");
  };
  const begin = (items: Exercise[], mode: Mode = "Choose") => {
    choose(index);
    start({ pool: items, mode: items.length < 2 ? "Flashcards" : mode });
    document.querySelector(".nl h1")?.scrollIntoView();
  };
  const total = areas.reduce((n, a) => n + all[a].length, 0),
    score = areas.reduce((n, a) => n + all[a].filter(done).length, 0);
  return (
    <div className="stack">
      <section className="panel">
        <div className="row">
          {levels.map((l) => (
            <button
              key={l}
              aria-pressed={l === level}
              onClick={() => change(l, section)}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="row spread">
          <h2>{level} course</h2>
          <span>
            {score.toLocaleString()} / {total.toLocaleString()} correct
          </span>
        </div>
        <progress aria-label="Band progress" max={total} value={score} />
        <div className="grid">
          {areas.map((a) => (
            <button
              key={a}
              aria-pressed={section === a}
              onClick={() => change(level, a)}
            >
              {a} · {all[a].filter(done).length}/{all[a].length}
            </button>
          ))}
        </div>
        <small>
          Unofficial practice. Words and sentences are grouped by their hardest
          kanji, with frequency or length for kana. Difficulty varies inside
          each level. Your latest result counts.
        </small>
        <div className="row">
          <ToolLink tool="guide" params={{ band: level }}>
            Study the {level} guide
          </ToolLink>
          <ToolLink tool="path" params={{ band: level }}>
            Guided units
          </ToolLink>
          <ToolLink tool="exam" params={{ band: level }}>
            Timed test
          </ToolLink>
          <ToolLink tool="revision">Due review</ToolLink>
        </div>
      </section>
      <section className="panel">
        <div className="row spread">
          <h2>{section}</h2>
          {!!missed.length && (
            <button onClick={() => begin(missed.slice(0, 10), "Recall")}>
              Fix mistakes · {missed.length}
            </button>
          )}
        </div>
        <label>
          Search this section
          <input
            type="search"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              choose(undefined);
            }}
            placeholder="Japanese or English"
          />
        </label>
        {!block.length ? (
          <p>No matches. Try a shorter search.</p>
        ) : (
          <>
            <label>
              Study set
              <select
                value={index}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {blocks.map((b, i) => (
                  <option key={i} value={i}>
                    {i + 1} · {b[0].model ?? b[0].front} ·{" "}
                    {b.filter(done).length}/{b.length}
                  </option>
                ))}
              </select>
            </label>
            <div className="row">
              <button disabled={index === 0} onClick={() => choose(index - 1)}>
                Previous set
              </button>
              <button
                disabled={index === blocks.length - 1}
                onClick={() => choose(index + 1)}
              >
                Next set
              </button>
              {next >= 0 && next !== index && (
                <button onClick={() => choose(next)}>
                  Resume set {next + 1}
                </button>
              )}
            </div>
            <div className="row">
              <button className="primary" onClick={() => begin(block)}>
                {section === "Grammar" ? "Fill the gaps" : "Practise set"}
              </button>
              {(section === "Words" || section === "Sentences") && (
                <button onClick={() => begin(block, "Listen")}>
                  Listening round
                </button>
              )}
              <button onClick={() => begin(shuffled(pool).slice(0, 10))}>
                Shuffle section
              </button>
            </div>
            {section === "Sentences" && (
              <small>
                Check the highlighted word in context, then listen with the text
                hidden. The sentences come from Tatoeba under{" "}
                <a href="https://creativecommons.org/licenses/by/2.0/fr/">
                  CC BY 2.0 FR
                </a>
                . Each credit links to its original.
              </small>
            )}
          </>
        )}
      </section>
      {block.map((c) => (
        <section className="panel" key={c.id}>
          <div className="row spread">
            <span className="overline">
              {done(c) ? "Correct" : latest.has(c.id) ? "Review" : c.deck}
            </span>
            {c.target && <strong lang="ja">{c.target}</strong>}
          </div>
          <div className="bigjp" lang="ja">
            {c.target
              ? c.front.split(c.target).map((s, i) => (
                  <span key={i}>
                    {i > 0 && <mark>{c.target}</mark>}
                    {s}
                  </span>
                ))
              : (c.model ?? c.front)}
          </div>
          {c.reading && c.reading !== c.front && <p lang="ja">{c.reading}</p>}
          <p>{c.back}</p>
          {c.source ? (
            <small>
              <a href={"https://tatoeba.org/en/sentences/show/" + c.source}>
                {c.note}
              </a>
            </small>
          ) : (
            c.note && <p className="inset">{c.note}</p>
          )}
          <div className="row">
            {section !== "Kanji" && (
              <Voice text={c.model || c.reading || c.front} />
            )}
            <AddCard
              deck={c.deck}
              front={c.model ?? c.front}
              reading={c.model ? "" : c.reading}
              back={c.back}
              note={c.note}
            />
            {section !== "Grammar" && (
              <ToolLink
                tool={section === "Kanji" ? "kanji" : "words"}
                params={{ q: c.target ?? c.front }}
              >
                {section === "Kanji" ? "Trace character" : "Look up"}
              </ToolLink>
            )}
          </div>
        </section>
      ))}
      <small>
        Common words and example links from JMdict via Jisho. Level estimates
        based on{" "}
        <a href="https://www.tanos.co.uk/jlpt/">
          Jonathan Waller’s JLPT Resources
        </a>
        . <a href="/reference/jisho-notices.txt">Sources and licenses</a>
      </small>
      <Credits />
    </div>
  );
}
