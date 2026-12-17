import { useState } from "react";
import { useStudy } from "../study";
import { type Card, lastTries, shuffled } from "./cards";
import { type Exercise } from "./culture";
import { uniqueId, download, useStored } from "./browser";
import {
  type Prompt,
  type Pack,
  readPack,
  packSchema,
  questionIssue,
  packExercises,
  packJSON,
  convertCards,
} from "./packData";
import { Quiz } from "./Challenges";
import { Voice, ToolLink } from "./ui";

function fresh(): Prompt {
  return {
    id: uniqueId(),
    stem: "",
    prompt: "",
    answer: "",
    b: "",
    c: "",
    feedback: "",
  };
}
function empty(): Pack {
  return {
    id: uniqueId(),
    title: "",
    source: "",
    revision: 1,
    introduction: "",
    items: [],
  };
}

function Author({
  initial,
  finish,
  cancel,
}: {
  initial: Pack;
  finish: (p: Pack) => void;
  cancel: () => void;
}) {
  const [pack, edit] = useState(initial);
  const [draft, write] = useState<Prompt>(fresh);
  const [message, alert] = useState("");
  const [cards] = useStored<Card[]>("cards", []);
  const decks = Array.from(new Set(cards.map((c) => c.deck)));
  const [deck, choose] = useState(decks[0] ?? "");
  const existing = pack.items.findIndex((i) => i.id === draft.id);
  const dirty = !!(
    draft.prompt ||
    draft.stem ||
    draft.answer ||
    draft.b ||
    draft.c ||
    draft.feedback
  );
  function add() {
    const issue = questionIssue(draft);
    if (issue) return alert(issue);
    const next = [...pack.items];
    const editItem = { ...draft, id: uniqueId() };
    if (existing >= 0) next[existing] = editItem;
    else next.push(editItem);
    if (
      !packSchema.safeParse({
        ...pack,
        title: pack.title.trim() || "New lesson",
        items: next,
      }).success
    )
      return alert(
        "Check for duplicate prompts, long fields or more than 100 questions.",
      );
    edit({ ...pack, items: next });
    write(fresh());
    alert("");
  }
  function commit() {
    if (dirty)
      return alert("Add the current question or clear it before saving.");
    const checked = packSchema.safeParse(pack);
    if (!checked.success)
      return alert("Add a title and at least one complete, distinct question.");
    finish(checked.data);
  }
  function move(index: number, delta: number) {
    const next = [...pack.items];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    edit({ ...pack, items: next });
  }
  return (
    <div className="stack">
      <section className="panel">
        <div className="row spread">
          <h2>Lesson editor</h2>
          <button onClick={cancel}>Cancel editing</button>
        </div>
        <label>
          Lesson title
          <input
            value={pack.title}
            onChange={(e) => edit({ ...pack, title: e.target.value })}
            maxLength={80}
          />
        </label>
        <label>
          Teaching notes
          <textarea
            rows={3}
            maxLength={4000}
            value={pack.introduction}
            onChange={(e) => edit({ ...pack, introduction: e.target.value })}
          />
        </label>
        <label>
          Source or credit
          <input
            value={pack.source}
            maxLength={500}
            onChange={(e) => edit({ ...pack, source: e.target.value })}
          />
        </label>
        {!pack.items.length && decks.length > 0 && (
          <details>
            <summary>Build from a custom deck</summary>
            <div className="stack">
              <label>
                Choose deck
                <select value={deck} onChange={(e) => choose(e.target.value)}>
                  {decks.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <small>
                Use 3–100 distinct cards. This copies the front, reading and
                meaning. Review the choices for ambiguity before sharing.
              </small>
              <button
                onClick={() => {
                  const items = convertCards(
                    cards.filter((c) => c.deck === deck),
                    uniqueId,
                  );
                  if (!items.length)
                    return alert(
                      "Use a deck with three distinct words and meanings.",
                    );
                  edit({ ...pack, title: pack.title || deck, items });
                  alert("");
                }}
              >
                Make questions
              </button>
            </div>
          </details>
        )}
      </section>
      <section className="panel">
        <h2>{existing >= 0 ? "Edit question" : "Add a question"}</h2>
        {(
          [
            ["stem", "Japanese example"],
            ["prompt", "Question"],
            ["answer", "Correct answer"],
            ["b", "Alternative 1"],
            ["c", "Alternative 2"],
            ["feedback", "Why it’s correct"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              value={draft[key]}
              maxLength={500}
              onChange={(e) => write({ ...draft, [key]: e.target.value })}
            />
          </label>
        ))}
        <div className="row">
          <button onClick={add}>
            {existing >= 0 ? "Update question" : "Add question"}
          </button>
          {dirty && (
            <button
              onClick={() => {
                write(fresh());
                alert("");
              }}
            >
              Clear question
            </button>
          )}
        </div>
        {message && <p role="alert">{message}</p>}
        <small>
          Questions are saved on this browser when you save the lesson. Editing
          a question starts fresh progress for it.
        </small>
      </section>
      <section className="panel">
        <h2>{pack.items.length} questions</h2>
        {pack.items.map((q, i) => (
          <div className="inset stack" key={q.id}>
            <h3>
              {i + 1}. {q.stem}
            </h3>
            <p>{q.prompt}</p>
            <p>Key · {q.answer}</p>
            <p>
              Alternatives · {q.b} · {q.c}
            </p>
            <p>{q.feedback}</p>
            <div className="row">
              <button
                disabled={dirty}
                onClick={() => {
                  write(q);
                  alert("");
                  document
                    .querySelector(".nl .panel:nth-of-type(2)")
                    ?.scrollIntoView();
                }}
              >
                Edit
              </button>
              <button disabled={!i} onClick={() => move(i, -1)}>
                Move up
              </button>
              <button
                disabled={i === pack.items.length - 1}
                onClick={() => move(i, 1)}
              >
                Move down
              </button>
              <button
                disabled={existing === i}
                onClick={() =>
                  edit({
                    ...pack,
                    items: pack.items.filter((t) => q.id !== t.id),
                  })
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        <button className="primary" onClick={commit}>
          Save lesson
        </button>
      </section>
    </div>
  );
}

export function Workshop() {
  const [packs, save, error] = useStored<Pack[]>("packs", []);
  const { data } = useStudy();
  const latest = lastTries(data.attempts);
  const [editing, edit] = useState<Pack>();
  const [incoming, preview] = useState<Pack>();
  const [message, notice] = useState("");
  const [confirm, remove] = useState("");
  const [round, start] = useState<{
    title: string;
    items: Exercise[];
    id: string;
  }>();
  const [filter, search] = useState("");
  function savePack(pack: Pack) {
    if (save((old) => [pack, ...old.filter((p) => p.id !== pack.id)])) {
      edit(undefined);
      preview(undefined);
      notice("Saved “" + pack.title + "”.");
      document.querySelector(".nl h1")?.scrollIntoView();
    }
  }
  function begin(title: string, items: Exercise[]) {
    start({ title, items, id: uniqueId() });
    document.querySelector(".nl h1")?.scrollIntoView();
  }
  async function load(f: File) {
    preview(undefined);
    notice("");
    try {
      if (f.size > 2000000) throw Error();
      preview(readPack(await f.text()));
    } catch {
      notice(
        "This file isn’t a valid lesson. Use a NihongoLearn lesson JSON file with up to 100 distinct questions.",
      );
    }
  }
  if (round)
    return (
      <Quiz
        key={round.id}
        round={{ title: round.title, items: round.items, prior: [] }}
        close={() => start(undefined)}
        exitLabel="My lessons"
        repeat={(items) => begin(round.title, items)}
      />
    );
  if (editing)
    return (
      <div className="stack">
        {error && <p role="alert">{error}</p>}
        <Author
          initial={editing}
          cancel={() => edit(undefined)}
          finish={savePack}
        />
      </div>
    );
  return (
    <div className="stack">
      <section className="panel">
        <h2>My lessons</h2>
        <p>
          Create a quiz for yourself or a study partner. Download the lesson
          file to share it. It includes teaching notes and answer keys. Your
          private study history stays separate.
        </p>
        <div className="row">
          <button
            className="primary"
            onClick={() => {
              edit(empty());
              notice("");
            }}
          >
            Create lesson
          </button>
          <ToolLink tool="decks">Make a deck</ToolLink>
        </div>
        <label>
          Import a lesson
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void load(f);
            }}
          />
        </label>
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
        {incoming && (
          <div className="inset stack">
            <span className="overline">Import preview</span>
            <h3>{incoming.title}</h3>
            <p>{incoming.source}</p>
            <p>{incoming.introduction}</p>
            <p>{incoming.items.length} questions · first example</p>
            <p className="jp">{incoming.items[0].stem}</p>
            <p>{incoming.items[0].prompt}</p>
            <small>
              Lessons are supplied by their authors. Check the answer key.
              Importing saves a separate copy.
            </small>
            <div className="row">
              <button onClick={() => savePack({ ...incoming, id: uniqueId() })}>
                Import a copy
              </button>
              <button onClick={() => preview(undefined)}>Cancel</button>
            </div>
          </div>
        )}
        {packs.length > 1 && (
          <label>
            Find a lesson
            <input
              type="search"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        )}
      </section>
      {packs
        .filter(
          (p) =>
            packs.length === 1 ||
            p.title.toLowerCase().includes(filter.toLowerCase()),
        )
        .map((p) => {
          const items = packExercises(p);
          const missed = items.filter(
            (q) => latest.get(q.id)?.correct === false,
          );
          return (
            <section className="panel" key={p.id}>
              <div className="row spread">
                <h2>{p.title}</h2>
                <small>Version {p.revision}</small>
              </div>
              {!!p.source && <small>{p.source}</small>}
              <p className="preserve">{p.introduction}</p>
              <p>
                {items.filter((q) => latest.get(q.id)?.correct).length} of{" "}
                {items.length} correct · {missed.length} to retry
              </p>
              <div className="row">
                <button
                  className="primary"
                  onClick={() => begin(p.title, items)}
                >
                  Start lesson
                </button>
                <button onClick={() => begin(p.title, shuffled(items))}>
                  Shuffle quiz
                </button>
                {missed.length > 0 && (
                  <button onClick={() => begin(p.title, missed)}>
                    Retry missed
                  </button>
                )}
              </div>
              <details>
                <summary>Review answer key</summary>
                {p.items.map((q) => (
                  <div className="inset stack" key={q.id}>
                    <p className="jp">{q.stem}</p>
                    <Voice text={q.stem} />
                    <p>{q.prompt}</p>
                    <strong>{q.answer}</strong>
                    <p>{q.feedback}</p>
                  </div>
                ))}
              </details>
              <div className="row">
                <button
                  onClick={() =>
                    download(
                      packJSON(p),
                      "nihongo-lesson-v" + p.revision + ".json",
                      "application/json",
                    )
                  }
                >
                  Download lesson
                </button>
                <button
                  onClick={() => edit({ ...p, revision: p.revision + 1 })}
                >
                  Edit lesson
                </button>
                <button
                  onClick={() => {
                    if (confirm === p.id) {
                      save((old) => old.filter((t) => t.id !== p.id));
                      remove("");
                      notice("");
                    } else remove(p.id);
                  }}
                >
                  {confirm === p.id ? "Confirm removal" : "Remove lesson"}
                </button>
                {confirm === p.id && (
                  <button onClick={() => remove("")}>Cancel</button>
                )}
              </div>
            </section>
          );
        })}
    </div>
  );
}
