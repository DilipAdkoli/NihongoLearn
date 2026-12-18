import { Link, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useStudy } from "../study";
import { useStored } from "./browser";
import { clean, lastTries, shuffled } from "./cards";
import {
  stages,
  sectionName,
  targets,
  guideFor,
  intro,
  areas,
  type Stage,
  type Lesson,
  type GuideData,
  type Guide as StudyGuide,
  type Area,
} from "./guide";
import { LessonView, scrollToGuide } from "./GuideLesson";
import { Classics } from "./Classics";
import { ToolLink, useData } from "./ui";

type Tab = "Chapters" | Area | "Audiobooks";
type Session = {
  items: Lesson[];
  position: number;
  missed: Lesson[];
  practice: boolean;
  chapter?: number;
};
function Credits() {
  return (
    <footer>
      <small>
        Guide data adapted from{" "}
        <a href="https://github.com/evanclan/OpenJLPT">OpenJLPT</a> with JMdict
        and KANJIDIC2 (EDRDG), Jonathan Waller’s JLPT lists and{" "}
        <a href="https://creativecommons.org/licenses/by/2.0/fr/">Tatoeba</a>.
        The adapted <a href="/reference/guide.json">dataset</a> is available
        under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        . <a href="/reference/openjlpt.txt">Source notices</a>
      </small>
    </footer>
  );
}
export function Guide() {
  const { band, area } = useLocalSearchParams<{
    band?: string;
    area?: string;
  }>();
  const [stored, remember, error] = useStored<Stage>("guideStage", "Start");
  const [stage, set] = useState<Stage>(
    stages.find((v) => v === band) ??
      (area && stored === "Start"
        ? "N5"
        : stages.includes(stored)
          ? stored
          : "Start"),
  );
  const [data, status] = useData<GuideData>("guide", stage !== "Start");
  const guide = stage === "Start" ? intro : data ? guideFor(data, stage) : null;
  const [initial, first] = useState(area);
  function choose(s: Stage) {
    remember(s);
    first(undefined);
    set(s);
    scrollToGuide();
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      {guide ? (
        <Library
          key={stage}
          stage={stage}
          guide={guide}
          choose={choose}
          initial={initial}
        />
      ) : (
        status
      )}
      <Credits />
    </>
  );
}

function Library({
  stage,
  guide,
  choose,
  initial,
}: {
  stage: Stage;
  guide: StudyGuide;
  choose: (s: Stage) => void;
  initial?: string;
}) {
  const { data } = useStudy();
  const latest = useMemo(() => lastTries(data.attempts), [data.attempts]);
  function result(x: Lesson) {
    const a = latest.get(x.id),
      b = latest.get("hand:" + x.id);
    return b && (!a || b.at > a.at) ? b.correct : a?.correct;
  }
  const [session, run] = useState<Session>();
  const basics = stage === "Start";
  const nextStage = stages[stages.indexOf(stage) + 1];
  const [tab, change] = useState<Tab>(
    (!basics && areas.find((a) => a === initial)) || "Chapters",
  );
  const [q, search] = useState("");
  const [page, move] = useState(0);
  const [only, filter] = useState("All");
  const [selected, select] = useState<number>();
  const { chapters, lessons, audio, gaps } = guide;
  const current = chapters.findIndex((group) =>
    group.some((x) => result(x) !== true),
  );
  const chapter = selected ?? Math.max(0, current);
  const active = chapters[chapter];
  const complete = (items: Lesson[]) => items.filter((x) => result(x)).length;
  const score = complete(lessons);
  const wrong = [...lessons, ...audio, ...gaps].filter(
    (x) => result(x) === false,
  );
  const pool = useMemo(
    () =>
      tab === "Fill in the word"
        ? gaps
        : tab === "Audio sentences"
          ? audio
          : tab === "Chapters"
            ? lessons
            : lessons.filter((x) => x.kind === tab),
    [audio, lessons, gaps, tab],
  );
  const needle = clean(q);
  const matched = useMemo(
    () =>
      needle
        ? pool.filter((x) =>
            clean(
              [
                x.title,
                x.reading,
                x.subtitle,
                x.note,
                x.point,
                x.stem,
                x.audio,
                x.kind === "Fill in the word" ? x.answer : "",
              ].join(" "),
            ).includes(needle),
          )
        : pool,
    [pool, needle],
  );
  const list = matched.filter(
    (x) =>
      only === "All" ||
      (only === "Missed" ? result(x) === false : result(x) === undefined),
  );
  const size = 12;
  const start =
    Math.min(page, Math.max(0, Math.ceil(list.length / size) - 1)) * size;
  function begin(items: Lesson[], practice = false, n?: number) {
    if (!items.length) return;
    run({ items, position: 0, missed: [], practice, chapter: n });
    scrollToGuide();
  }
  function leave() {
    run(undefined);
    scrollToGuide();
  }
  function pick(tab: Tab) {
    change(tab);
    search("");
    move(0);
    filter("All");
  }
  if (session) {
    const { position, items, missed, chapter: n, practice } = session;
    const x = items[position];
    const more = n !== undefined && n + 1 < chapters.length;
    if (!x)
      return (
        <section className="panel">
          <span className="overline">
            {stage} · {practice ? "Practice" : "Lesson review"}
          </span>
          <h2>
            {items.length - missed.length} of {items.length} correct
          </h2>
          <progress
            value={items.length - missed.length}
            max={items.length}
            aria-label="Session result"
          />
          {missed.length > 0 ? (
            <>
              <p>Try the missed questions again before moving on.</p>
              <button
                className="primary"
                onClick={() => begin(missed, true, n)}
              >
                Retry {missed.length} missed
              </button>
            </>
          ) : (
            <p>
              Say one example aloud from memory, then write a sentence of your
              own.
            </p>
          )}
          <div className="row">
            {more && (
              <button
                onClick={() => {
                  select(n + 1);
                  begin(chapters[n + 1], false, n + 1);
                }}
              >
                Next chapter
              </button>
            )}
            {current < 0 && nextStage && (
              <button className="primary" onClick={() => choose(nextStage)}>
                Continue to {nextStage}
              </button>
            )}
            {!basics && (
              <ToolLink tool="exam" params={{ band: stage }}>
                Take a test
              </ToolLink>
            )}
            <button onClick={leave}>Back to guide</button>
          </div>
        </section>
      );
    return (
      <section className="panel">
        <div className="row spread">
          <strong>
            {stage} · {x.kind} · {position + 1} of {items.length}
          </strong>
          <button onClick={leave}>Back to guide</button>
        </div>
        <progress
          value={position}
          max={items.length}
          aria-label="Lesson progress"
        />
        <LessonView
          key={x.id}
          lesson={x}
          practice={practice}
          last={position === items.length - 1}
          next={(correct) => {
            run({
              ...session,
              position: position + 1,
              missed: correct ? missed : [...missed, x],
            });
            scrollToGuide();
          }}
        />
      </section>
    );
  }
  return (
    <div className="stack">
      <section className="panel">
        <div className="row">
          {stages.map((v) => (
            <button
              key={v}
              aria-pressed={v === stage}
              onClick={() => v !== stage && choose(v)}
            >
              {v === "Start" ? "From zero" : v}
            </button>
          ))}
        </div>
        <div className="row spread">
          <h2>{sectionName[stage]}</h2>
          <span className="tag">
            {score.toLocaleString("en-US")} /{" "}
            {lessons.length.toLocaleString("en-US")} correct
          </span>
        </div>
        <progress
          value={score}
          max={lessons.length}
          aria-label="Guide progress"
        />
        <p>{targets[stage]}</p>
        <div className="row">
          {current >= 0 ? (
            <button
              className="primary"
              onClick={() => {
                select(current);
                begin(
                  chapters[current].filter((x) => result(x) !== true),
                  false,
                  current,
                );
              }}
            >
              {score ? "Continue" : "Start"} chapter {current + 1}
            </button>
          ) : nextStage ? (
            <button className="primary" onClick={() => choose(nextStage)}>
              Continue to {nextStage}
            </button>
          ) : (
            <ToolLink primary tool="exam" params={{ band: stage }}>
              Test yourself
            </ToolLink>
          )}
          {wrong.length > 0 && (
            <button onClick={() => begin(wrong.slice(0, 20), true)}>
              Review mistakes · {wrong.length}
            </button>
          )}
          {!basics && (
            <ToolLink tool="exam" params={{ band: stage }}>
              {stage} tests
            </ToolLink>
          )}
        </div>
        <small>
          {basics
            ? "Go in order from the five vowels to your first conversation. Your last answers determine where you resume."
            : "The levels are unofficial study bands. Each chapter mixes new words, kanji and grammar. Extra audio practice is optional."}
        </small>
      </section>
      <section className="panel">
        {basics ? (
          <div className="row">
            <Link href="/hiragana-path">Hiragana path</Link>
            <Link href="/katakana-path">Katakana path</Link>
            <Link href="/sound-rules">Sound rules</Link>
            <Link href="/numbers">Numbers</Link>
            <Link href="/counters">Counters</Link>
          </div>
        ) : (
          <div className="row">
            {(["Chapters", ...areas, "Audiobooks"] as Tab[]).map((v) => (
              <button key={v} aria-pressed={tab === v} onClick={() => pick(v)}>
                {v}
              </button>
            ))}
          </div>
        )}
        {tab === "Audiobooks" ? (
          <Classics />
        ) : tab === "Chapters" ? (
          <>
            <label>
              Chapter
              <select value={chapter} onChange={(e) => select(+e.target.value)}>
                {chapters.map((items, i) => (
                  <option key={i} value={i}>
                    {i + 1} / {chapters.length} · {items[0].title} ·{" "}
                    {complete(items)}/{items.length}
                  </option>
                ))}
              </select>
            </label>
            <div className="row">
              <button
                className="primary"
                onClick={() => begin(active, false, chapter)}
              >
                Study chapter {chapter + 1}
              </button>
              <button onClick={() => begin(active, true, chapter)}>
                Quiz only
              </button>
            </div>
            <div className="grid">
              {active.map((x, i) => (
                <button
                  className="guide-item"
                  key={x.id}
                  onClick={() => begin(active.slice(i), false, chapter)}
                >
                  <small>
                    {i + 1} · {x.kind}{" "}
                    {result(x) === undefined
                      ? ""
                      : result(x)
                        ? " · Correct"
                        : " · Try again"}
                  </small>
                  <strong>{x.title}</strong>
                  <span>{x.subtitle}</span>
                </button>
              ))}
            </div>
            <div className="row spread">
              <button
                disabled={!chapter}
                onClick={() => {
                  select(chapter - 1);
                  scrollToGuide();
                }}
              >
                Previous chapter
              </button>
              <button
                disabled={chapter === chapters.length - 1}
                onClick={() => {
                  select(chapter + 1);
                  scrollToGuide();
                }}
              >
                Next chapter
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="row spread">
              <h2>
                {stage} · {tab}
              </h2>
              <span className="tag">
                {complete(pool)} / {pool.length} correct
              </span>
            </div>
            {tab === "Fill in the word" && (
              <p>
                Rebuild the original line in kana or kanji. Each gap has a
                target word. Other ways of saying the same thing may also be
                good Japanese. Each sentence is grouped by the missing word’s
                level.
              </p>
            )}
            {(tab === "Listening" || tab === "Audio sentences") && (
              <p>
                Listen with your device’s Japanese voice. Try to answer before
                opening the transcript. Audio sentences are grouped by a target
                word, so some use more advanced language.
              </p>
            )}
            {tab === "Kanji" && (
              <p>
                On readings often appear in compounds. Kun readings come from
                native Japanese words. A dot separates a kanji reading from its
                kana ending. Learn one whole word first.
              </p>
            )}
            <div className="grid">
              <label>
                Search {tab.toLowerCase()}
                <input
                  type="search"
                  value={q}
                  placeholder="Japanese or English"
                  onChange={(e) => {
                    move(0);
                    search(e.target.value);
                  }}
                />
              </label>
              <label>
                Show
                <select
                  value={only}
                  onChange={(e) => {
                    move(0);
                    filter(e.target.value);
                  }}
                >
                  {["All", "New", "Missed"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            {!list.length ? (
              <p>No matches. Try a different word or filter.</p>
            ) : (
              <>
                <div className="row">
                  <button
                    className="primary"
                    onClick={() => begin(list.slice(start, start + size))}
                  >
                    Study this set
                  </button>
                  <button
                    onClick={() => begin(shuffled(list).slice(0, 10), true)}
                  >
                    Random quiz · {Math.min(list.length, 10)}
                  </button>
                </div>
                <div className="grid">
                  {list.slice(start, start + size).map((x, i) => (
                    <button
                      className="guide-item"
                      key={x.id}
                      onClick={() =>
                        begin(
                          x.group
                            ? list.filter(
                                (t) =>
                                  t.group === x.group &&
                                  list.indexOf(t) >= start + i,
                              )
                            : list.slice(start + i, start + size),
                        )
                      }
                    >
                      <small>
                        {start + i + 1} ·{" "}
                        {result(x) === undefined
                          ? "New"
                          : result(x)
                            ? "Correct"
                            : "Try again"}
                      </small>
                      <strong>{x.title}</strong>
                      <span>{x.subtitle}</span>
                    </button>
                  ))}
                </div>
                <div className="row spread">
                  <button
                    disabled={!start}
                    onClick={() => {
                      move(start / size - 1);
                      scrollToGuide();
                    }}
                  >
                    Previous set
                  </button>
                  <span>
                    {start + 1}–{Math.min(start + size, list.length)} of{" "}
                    {list.length}
                  </span>
                  <button
                    disabled={start + size >= list.length}
                    onClick={() => {
                      move(start / size + 1);
                      scrollToGuide();
                    }}
                  >
                    Next set
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </section>
      <section className="panel">
        <h3>After studying</h3>
        <p>
          Close the examples. Speak a new sentence, write it down and compare it
          with the model. Revisit missed items tomorrow.
        </p>
        <div className="row">
          <ToolLink tool="revision">Review mistakes</ToolLink>
          <ToolLink tool="speak">Conversation</ToolLink>
          <ToolLink tool="journal">Write a journal</ToolLink>
          <ToolLink tool="forms">Verb practice</ToolLink>
          {!basics && (
            <ToolLink tool="course" params={{ band: stage }}>
              More {stage} exercises
            </ToolLink>
          )}
        </div>
      </section>
    </div>
  );
}
