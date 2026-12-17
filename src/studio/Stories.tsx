import { useMemo, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useStudy } from "../study";
import { AddCard, Voice, ToolLink } from "./ui";
import { lastTries, shuffled } from "./cards";
import { stories, dailyWord } from "./stories";
import { Practice } from "./Practice";
import { Quiz } from "./Challenges";
import type { Exercise } from "./culture";

export function Stories() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const { data } = useStudy();
  const id = topic ?? "";
  const [deck, practice] = useState(false);
  const [quiz, start] = useState<Exercise[]>([]);
  const [cycle, again] = useState(0);
  const recent = useMemo(() => lastTries(data.attempts), [data.attempts]);
  const active = stories.find((s) => s.id === id);
  const { card, story } = dailyWord(new Date());
  function show(id: string) {
    router.setParams({ topic: id });
    document.querySelector("main.nl h1")?.scrollIntoView();
  }
  function play(items: Exercise[]) {
    start(items);
    again(cycle + 1);
    document.querySelector("main.nl h1")?.scrollIntoView();
  }
  if (active) {
    if (deck)
      return (
        <Practice
          pool={active.cards}
          initialMode="Choose"
          onClose={() => practice(false)}
        />
      );
    if (quiz.length)
      return (
        <Quiz
          key={cycle}
          round={{ items: quiz, title: active.title, prior: [] }}
          close={() => play([])}
          repeat={play}
          exitLabel="Back to story"
        />
      );
    return (
      <div className="stack">
        <div className="row spread">
          <button onClick={() => show("")}>All topics</button>
          <span className="tag">{active.topic}</span>
        </div>
        <section className="panel">
          <h2>{active.title}</h2>
          {active.lines.map(([ja, en]) => (
            <div className="stack" key={ja}>
              <p className="jp" lang="ja">
                {ja}
              </p>
              <div className="row spread">
                <Voice text={ja} />
                <details>
                  <summary>Meaning</summary>
                  <p>{en}</p>
                </details>
              </div>
            </div>
          ))}
          <div className="row">
            <button
              className="primary"
              onClick={() => play([active.check, ...shuffled(active.gaps)])}
            >
              Try 7 questions
            </button>
            <ToolLink tool="reader" params={{ topic: id }}>
              Read with furigana
            </ToolLink>
          </div>
        </section>
        <section className="panel">
          <div className="row spread">
            <h2>Words in context</h2>
            <button
              onClick={() => {
                practice(true);
                document.querySelector("main.nl h1")?.scrollIntoView();
              }}
            >
              Practice 6 words
            </button>
          </div>
          <div className="grid">
            {active.cards.map((c) => (
              <article className="inset stack" key={c.id}>
                <h3 className="jp" lang="ja">
                  {c.front}
                </h3>
                {c.reading !== c.front && <span lang="ja">{c.reading}</span>}
                <p>{c.back}</p>
                <p lang="ja">{c.note}</p>
                <AddCard
                  front={c.front}
                  reading={c.reading}
                  back={c.back}
                  note={c.note}
                  deck={active.topic}
                />
              </article>
            ))}
          </div>
        </section>
        <button
          onClick={() =>
            show(stories[(stories.indexOf(active) + 1) % stories.length].id)
          }
        >
          Next story
        </button>
      </div>
    );
  }
  return (
    <div className="stack">
      <section className="panel">
        <span className="overline">Word of the day · {story.topic}</span>
        <div className="row">
          <h2 lang="ja" className="bigjp">
            {card.front}
          </h2>
          {card.reading !== card.front && <span lang="ja">{card.reading}</span>}
          <span>{card.back}</span>
        </div>
        <p lang="ja" className="jp">
          {card.note}
        </p>
        <div className="row">
          <Voice text={card.reading} />
          <AddCard
            front={card.front}
            reading={card.reading}
            back={card.back}
            note={card.note}
            deck={story.topic}
          />
          <button onClick={() => show(story.id)}>Read today’s story</button>
        </div>
      </section>
      <h2>Choose a topic</h2>
      <div className="grid">
        {stories.map((s) => {
          const score = [s.check, ...s.gaps].filter(
            (q) => recent.get(q.id)?.correct,
          ).length;
          return (
            <article className="panel" key={s.id}>
              <span className="overline">{s.topic}</span>
              <h3>{s.title}</h3>
              <p lang="ja" className="jp">
                {s.lines[0][0]}
              </p>
              <small>{score} of 7 latest answers correct</small>
              <progress
                max={7}
                value={score}
                aria-label={s.topic + " questions"}
              />
              <button onClick={() => show(s.id)}>
                Read {s.topic.toLowerCase()} story
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
