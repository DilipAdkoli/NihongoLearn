import type { GuideData } from "./guide";
import type { Corpus } from "./course";
import type { Pack } from "./packData";
import { useState, useMemo } from "react";
import { Link } from "expo-router";
import { useStudy } from "../study";
import { useReviewQueue } from "../useReviewQueue";
import { useRecorder, useStored } from "./browser";
import { type Card, shuffled } from "./cards";
import {
  revision,
  retryMatches,
  type Candidate,
  type Glyph,
} from "./retryItems";
import { TypeKana } from "./TypeKana";
import { useData, Voice, ToolLink } from "./ui";
import { Credits, type Word } from "./Reference";

const emptyPacks: Pack[] = [];
const empty: Card[] = [];
function Retry({
  item,
  finish,
}: {
  item: Candidate;
  finish: (ok: boolean) => void;
}) {
  const { record, saving, error } = useRecorder();
  const [response, edit] = useState("");
  const [success, setSuccess] = useState<boolean>();
  const [support, aid] = useState(false);
  const options = useMemo(
    () => (item.choices ? shuffled(item.choices) : []),
    [item],
  );
  async function grade(text: string, skip = false) {
    if (success !== undefined || saving) return;
    const correct = !skip && retryMatches(item, text);
    if (
      await record(
        item.id,
        text,
        correct,
        item.audio && !support
          ? "listening"
          : item.choices || item.audio
            ? "recognition"
            : "recall",
      )
    ) {
      edit(text);
      setSuccess(correct);
    }
  }
  return (
    <div className="stack">
      <span className="overline">{item.skill}</span>
      {item.stem && (
        <p className="jp" lang="ja">
          {item.stem}
        </p>
      )}
      <h2>{item.prompt}</h2>
      {item.feedback.startsWith("Tatoeba #") && <small>{item.feedback}</small>}
      {item.audio && (
        <>
          <Voice text={item.audio} />
          {support || success !== undefined ? (
            <p className="jp" lang="ja">
              {item.audio}
            </p>
          ) : (
            !!options.length && (
              <button onClick={() => aid(true)}>Read transcript</button>
            )
          )}
        </>
      )}
      {!!options.length ? (
        <div className="choices">
          {options.map((o) => (
            <button
              key={o}
              disabled={success !== undefined || saving}
              className={
                success === undefined
                  ? ""
                  : item.answer === o
                    ? "right"
                    : o === response
                      ? "miss"
                      : ""
              }
              onClick={() => void grade(o)}
            >
              {o}
            </button>
          ))}
        </div>
      ) : (
        success === undefined && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (response.trim()) void grade(response.trim());
            }}
          >
            <label>
              Your answer
              <input
                autoComplete="off"
                maxLength={500}
                value={response}
                lang="ja"
                onChange={(e) => edit(e.target.value)}
              />
            </label>
            <TypeKana value={response} change={edit} />
            <div className="row">
              <button className="primary" disabled={saving || !response.trim()}>
                Check answer
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void grade("—", true)}
              >
                Show answer
              </button>
            </div>
          </form>
        )
      )}
      {success !== undefined && (
        <>
          <div className="inset stack" role="status">
            <strong>{success ? "Correct" : "Check the model answer"}</strong>
            {!success && <span>You entered {response}</span>}
            <p className="jp">{item.answer}</p>
            {item.kana && item.kana !== item.answer && (
              <p lang="ja">{item.kana}</p>
            )}
            {item.feedback && <p>{item.feedback}</p>}
          </div>
          <button className="primary" onClick={() => finish(success)}>
            Continue
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function Revision() {
  const { data } = useStudy();
  const { now } = useReviewQueue(data);
  const [packs] = useStored<Pack[]>("packs", emptyPacks);
  const [cards] = useStored<Card[]>("cards", empty);
  const [words, wordsStatus] = useData<Word[]>("words");
  const hasCourse = data.attempts.some((a) => /^(?:term|line):/.test(a.kanaId));
  const hasGuide = data.attempts.some((a) =>
    /^(?:hand|entry|rule|glyph|clip|gap):/.test(a.kanaId),
  );
  const [guide, guideStatus] = useData<GuideData>("guide", hasGuide);
  const [corpus, courseStatus] = useData<Corpus>("course", hasCourse);
  const [glyphs, kanjiStatus] = useData<Glyph[]>("kanji");
  const [filter, select] = useState("");
  const [round, play] = useState<Candidate[]>([]);
  const [index, move] = useState(0);
  const [wrong, miss] = useState<Candidate[]>([]);
  const [take, limit] = useState(15);
  const all = useMemo(
    () =>
      revision(
        data,
        now,
        cards,
        words ?? [],
        glyphs ?? [],
        packs,
        corpus,
        guide,
      ),
    [data, now, cards, words, glyphs, packs, corpus, guide],
  );
  const skills = [...new Set(all.map((i) => i.skill))];
  const active = skills.includes(filter) ? filter : "";
  const list = all.filter((i) => !active || i.skill === active);
  const missed = list.filter((i) => i.missed);
  const due = list.filter((i) => i.missed || i.due <= now);
  function start(items: Candidate[]) {
    move(0);
    miss([]);
    play(items.slice(0, 10));
    document.querySelector(".nl h1")?.scrollIntoView();
  }
  const item = round[index];
  if (item)
    return (
      <section className="panel">
        <div className="row spread">
          <span>
            Question {index + 1} of {round.length}
          </span>
          <button onClick={() => start([])}>End review</button>
        </div>
        <progress
          aria-label="Review progress"
          max={round.length}
          value={index}
        />
        <Retry
          key={item.id}
          item={item}
          finish={(correct) => {
            if (!correct) miss([...wrong, item]);
            move(index + 1);
          }}
        />
      </section>
    );
  if (round.length)
    return (
      <section className="panel">
        <h2>
          {round.length - wrong.length} of {round.length} correct
        </h2>
        {wrong.length > 0 && (
          <button className="primary" onClick={() => start(wrong)}>
            Retry mistakes
          </button>
        )}
        <button onClick={() => start([])}>Back to my list</button>
      </section>
    );
  return (
    <div className="stack">
      <section className="panel">
        <h2>Study tool review</h2>
        <p>
          Retry missed questions and revisit typed answers when they are due.
          Your latest answers update this list. Original test reports and
          challenge scores stay intact.
        </p>
        <label>
          Skill
          <select
            value={active}
            onChange={(e) => {
              select(e.target.value);
              limit(15);
            }}
          >
            <option value="">All skills</option>
            {skills.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="row">
          <span className="tag">{missed.length} mistakes</span>
          <span className="tag">{due.length - missed.length} due</span>
          <span className="tag">{list.length - due.length} later</span>
        </div>
        {!words && wordsStatus}
        {!glyphs && kanjiStatus}
        {hasGuide && !guide && guideStatus}
        {hasCourse && !corpus && courseStatus}
        {due.length ? (
          <button className="primary" onClick={() => start(due)}>
            Review {Math.min(due.length, 10)} now
          </button>
        ) : (
          <p>Nothing due here right now.</p>
        )}
        <div className="row">
          <Link href="/mistakes" asChild>
            <a className="btn">Lesson mistakes</a>
          </Link>
          <ToolLink tool="challenges">Mixed practice</ToolLink>
        </div>
      </section>
      {list.slice(0, take).map((i) => (
        <section className="panel" key={i.id}>
          <div className="row spread">
            <span className="overline">{i.skill}</span>
            <small>
              {i.missed
                ? "Try again"
                : i.due <= now
                  ? "Due now"
                  : "Due " + new Date(i.due).toLocaleDateString()}
            </small>
          </div>
          {i.stem && (
            <p lang="ja" className="jp">
              {i.stem}
            </p>
          )}
          <h3>{i.prompt}</h3>
          <details>
            <summary>See previous answer</summary>
            <div className="stack">
              <p>You answered · {i.previous}</p>
              <p>
                Model · {i.answer}{" "}
                {i.kana && i.answer !== i.kana && "(" + i.kana + ")"}
              </p>
              <p>{i.feedback}</p>
            </div>
          </details>
          <button onClick={() => start([i])}>Practice this item</button>
        </section>
      ))}
      {list.length > take && (
        <button onClick={() => limit(take + 15)}>Show more</button>
      )}
      <Credits />
    </div>
  );
}
