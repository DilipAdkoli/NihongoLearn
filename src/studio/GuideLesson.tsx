import { useMemo, useState } from "react";
import { Link } from "expo-router";
import { useRecorder, useStored } from "./browser";
import { clean, shuffled } from "./cards";
import type { Example, Lesson } from "./guide";
import { TypeKana } from "./TypeKana";
import { Voice, AddCard, ToolLink } from "./ui";

function Japanese({ line, ruby }: { line: Example; ruby: boolean }) {
  return (
    <span className="jp" lang="ja">
      {ruby && line.furigana
        ? line.furigana.split(/(\{[^{}|]+\|[^{}]+\})/g).map((part, i) => {
            const pair = /^\{([^{}|]+)\|([^{}]+)\}$/.exec(part);
            return pair ? (
              <ruby key={i}>
                {pair[1]}
                <rt>{pair[2]}</rt>
              </ruby>
            ) : (
              part
            );
          })
        : line.ja}
    </span>
  );
}
function Sample({
  line,
  ruby,
  save = true,
}: {
  line: Example;
  ruby: boolean;
  save?: boolean;
}) {
  return (
    <div className="inset stack">
      <Japanese line={line} ruby={ruby} />
      <p>{line.en}</p>
      <div className="row spread">
        <Voice text={line.ja} />
        {save && (
          <AddCard
            front={line.ja}
            back={line.en}
            deck="Examples"
            note={line.tatoeba_id ? "Tatoeba #" + line.tatoeba_id : "OpenJLPT"}
          />
        )}
      </div>
      {!!line.tatoeba_id && (
        <small>
          <a
            href={"https://tatoeba.org/sentences/show/" + line.tatoeba_id}
            target="_blank"
            rel="noreferrer"
          >
            Tatoeba #{line.tatoeba_id} · Contributors
          </a>
        </small>
      )}
    </div>
  );
}
function Explain({
  lesson: x,
  results = false,
}: {
  lesson: Lesson;
  results?: boolean;
}) {
  const [ruby, setRuby, error] = useStored("guideRuby", true);
  const basic = x.kind === "Basics";
  const lines = x.examples ?? [];
  const shown = x.kind === "Grammar" && !results ? lines.slice(0, -1) : lines;
  return (
    <div className="stack">
      <div>
        <h2 className={basic ? "" : "bigjp"}>{x.title}</h2>
        {x.reading && !basic && <p>{x.reading}</p>}
        {!basic && <strong>{x.subtitle}</strong>}
      </div>
      {x.sound && <Voice text={x.sound} />}
      {x.point && (
        <p>
          {x.kind === "Grammar" && <b>Build it · </b>}
          {x.point}
        </p>
      )}
      {x.note && <p style={{ whiteSpace: "pre-line" }}>{x.note}</p>}
      {basic && <p>{x.reading}</p>}
      {!!shown.some((e) => e.furigana) && (
        <label className="row">
          <input
            type="checkbox"
            checked={ruby}
            onChange={() => setRuby(!ruby)}
          />
          Show furigana
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      {shown.map((e, i) => (
        <Sample line={e} ruby={ruby} key={i} save={!basic} />
      ))}
      {!!x.related?.length && (
        <div className="stack">
          <h3>In words</h3>
          {x.related.map((w) => (
            <div className="inset row spread" key={w.id}>
              <div className="grow">
                <b className="jp" lang="ja">
                  {w.word}
                </b>{" "}
                · {w.reading}
                <p>{w.meanings.join(" · ")}</p>
              </div>
              <Voice text={w.reading} />
            </div>
          ))}
        </div>
      )}
      <div className="row">
        {!basic && (
          <AddCard
            front={x.title}
            back={x.subtitle}
            reading={x.reading}
            deck="Guide"
            note={x.kind === "Grammar" ? x.point : ""}
          />
        )}
        {x.kind === "Kanji" && (
          <ToolLink tool="kanji" params={{ q: x.title }}>
            Stroke practice
          </ToolLink>
        )}
        {x.kind === "Words" && (
          <ToolLink tool="words" params={{ q: x.title }}>
            Dictionary
          </ToolLink>
        )}
        {basic && (
          <>
            <Link href="/hiragana-path">Hiragana path</Link>
            <Link href="/katakana-path">Katakana path</Link>
          </>
        )}
      </div>
    </div>
  );
}

export function LessonView({
  lesson: x,
  practice,
  next,
  last,
}: {
  lesson: Lesson;
  practice: boolean;
  next: (correct: boolean) => void;
  last: boolean;
}) {
  const passage = x.kind === "Reading" || x.kind === "Listening";
  const gap = x.kind === "Fill in the word";
  const audio = !!x.audio;
  const [test, ask] = useState(practice || passage || audio || gap);
  const [reveal, show] = useState(false);
  const [result, set] = useState<boolean>();
  const [response, edit] = useState("");
  const [type, toggle] = useState(gap);
  const { saving, record, error } = useRecorder();
  const options = useMemo(() => shuffled(x.choices ?? []), [x]);
  const done = result !== undefined;
  const finish = async (text: string, giveUp = false) => {
    if (done || saving) return;
    const success =
      !giveUp &&
      (type
        ? [x.answer, x.kana ?? x.answer, ...(x.alternatives ?? [])].some(
            (a) => clean(text) === clean(a),
          )
        : text === x.answer);
    const mode = type
      ? "recall"
      : audio && !reveal
        ? "listening"
        : "recognition";
    const id = type && !gap ? "hand:" + x.id : x.id;
    if (await record(id, text, success, mode)) {
      edit(text);
      set(success);
    }
  };
  if (!test)
    return (
      <>
        <Explain lesson={x} />
        <button
          className="primary"
          onClick={() => {
            ask(true);
            scrollToGuide();
          }}
        >
          Check yourself
        </button>
      </>
    );
  return (
    <>
      {passage && (
        <span className="overline">
          {x.title} · {x.subtitle}
        </span>
      )}
      {x.stem && (
        <p className={passage ? "inset jp" : "bigjp"} lang="ja">
          {x.stem}
        </p>
      )}
      {audio && (
        <>
          <Voice text={x.audio!} />
          {!reveal && !done ? (
            <button onClick={() => show(true)}>Show transcript</button>
          ) : (
            <p className="inset jp" lang="ja">
              {x.audio}
            </p>
          )}
        </>
      )}
      <h2>{x.prompt}</h2>
      {gap && !done && (
        <>
          {!reveal ? (
            <button onClick={() => show(true)}>Word hint</button>
          ) : (
            <div className="inset">
              <b>{x.point}</b> · {x.reading?.length} kana · Starts with{" "}
              {x.reading?.slice(0, 1)}
            </div>
          )}
        </>
      )}
      {x.kind === "Words" && x.answer === x.reading && !done && (
        <button
          onClick={() => {
            toggle(!type);
            edit("");
          }}
        >
          {type ? "Use choices" : "Type the reading"}
        </button>
      )}
      {type ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void finish(response);
          }}
        >
          <label>
            {gap ? "Missing word in Japanese" : "Reading in kana"}
            <input
              lang="ja"
              value={response}
              disabled={done || saving}
              onChange={(e) => edit(e.target.value)}
              autoComplete="off"
            />
          </label>
          {!done && (
            <>
              <TypeKana value={response} change={edit} />
              <button className="primary" disabled={!response.trim() || saving}>
                {gap ? "Check word" : "Check reading"}
              </button>
            </>
          )}
        </form>
      ) : (
        <div className="choices">
          {options.map((o) => (
            <button
              key={o}
              disabled={done || saving}
              onClick={() => void finish(o)}
              className={
                !done
                  ? ""
                  : x.answer === o
                    ? "right"
                    : o === response
                      ? "miss"
                      : ""
              }
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {!done && (
        <button disabled={saving} onClick={() => void finish("", true)}>
          I don’t know
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {done && (
        <>
          <div className="inset stack" role="status">
            <h3>{result ? "Correct" : "Review this one"}</h3>
            {!result && <strong>{x.answer}</strong>}
            <p>{x.feedback}</p>
            {reveal && (
              <small>
                {gap
                  ? "Practised with a hint."
                  : "Practised with the transcript."}
              </small>
            )}
          </div>
          <button className="primary" onClick={() => next(!!result)}>
            {last ? "See results" : "Next lesson"}
          </button>
          {passage ? (
            <details className="stack">
              <summary>Summary and vocabulary</summary>
              <p>{x.point}</p>
              <p>{x.note}</p>
            </details>
          ) : gap || x.kind === "Audio sentences" ? (
            <Sample line={x.examples![0]} ruby />
          ) : (
            <details>
              <summary>Review the lesson</summary>
              <Explain lesson={x} results />
            </details>
          )}
        </>
      )}
    </>
  );
}
export function scrollToGuide() {
  document.querySelector(".nl h1")?.scrollIntoView({ block: "start" });
}
