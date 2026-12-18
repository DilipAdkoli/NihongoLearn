import { Coach } from "./Coach";
import { WebTutor, erase, type Size } from "./localModel";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "expo-router";
import { useStudy } from "../study";
import { grammarTopics } from "../grammarCourse";
import { kana } from "../learning";
import { mistakeJournal } from "../mistakeJournal";
import { journalCourses } from "../journalCourses";
import { Voice, ToolLink, AddCard } from "./ui";
import { useStored, useRecorder } from "./browser";
import { activities, insights } from "./insights";
import { levels } from "./examBank";
import { shuffled, lastTries } from "./cards";
import { TypeKana } from "./TypeKana";
import {
  deviceModel,
  languageOptions,
  generate,
  findTopics,
  makePrompt,
  tasks,
  topics,
  type Exchange,
  type Task,
  type Topic,
} from "./tutor";
import type { Entry } from "./composition";

function MicroQuiz({ lesson }: { lesson: Topic }) {
  const { record, saving, error } = useRecorder();
  const [guess, answer] = useState("");
  const options = useMemo(() => shuffled(lesson.choices), [lesson.id]);
  return (
    <div className="stack">
      <h3>{lesson.prompt}</h3>
      <p className="jp" lang="ja">
        {lesson.stem}
      </p>
      <div className="choices">
        {options.map((o) => (
          <button
            key={o}
            disabled={saving || !!guess}
            className={
              !guess
                ? ""
                : o === lesson.answer
                  ? "right"
                  : o === guess
                    ? "miss"
                    : ""
            }
            onClick={async () => {
              if (await record("grammar:" + lesson.id, o, lesson.answer === o))
                answer(o);
            }}
          >
            {o}
          </button>
        ))}
      </div>
      {guess && (
        <p role="status">
          {guess === lesson.answer
            ? "Correct. "
            : "Answer · " + lesson.answer + ". "}
          {lesson.feedback}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function Lesson({
  lesson,
  ask,
}: {
  lesson: Topic;
  ask: (value: string) => void;
}) {
  const [quiz, show] = useState(false);
  return (
    <section className="panel">
      <span className="overline">{lesson.topic}</span>
      <h2>{lesson.title}</h2>
      {quiz ? (
        <MicroQuiz lesson={lesson} />
      ) : (
        <>
          <p>{lesson.explanation}</p>
          <div className="inset stack">
            <p className="jp" lang="ja">
              {lesson.japanese}
            </p>
            <p>{lesson.english}</p>
            <Voice text={lesson.japanese} />
          </div>
        </>
      )}
      <div className="row">
        <button className="primary" onClick={() => show(!quiz)}>
          {quiz ? "Read lesson" : "Test myself"}
        </button>
        <Link
          href={{ pathname: "/grammar", params: { topic: lesson.group } }}
          asChild
        >
          <a className="btn">Practice topic</a>
        </Link>
        <AddCard
          front={lesson.japanese}
          back={lesson.english}
          deck="Grammar"
          note={lesson.explanation.slice(0, 500)}
        />
        <button onClick={() => ask(lesson.title + " — " + lesson.japanese)}>
          Ask device tutor
        </button>
      </div>
    </section>
  );
}
type Page = "Coach" | "Find a lesson" | "My mistakes" | "Device AI";
type Source = { text: string; task: Task };
export function Sensei() {
  const { data } = useStudy();
  const [tab, open] = useState<Page>("Find a lesson");
  const [query, search] = useState("");
  const [group, filter] = useState("");
  const [count, limit] = useState(4);
  const [request, setRequest] = useState<Source>({ text: "", task: "Explain" });
  const recent = useMemo(() => lastTries(data.attempts), [data.attempts]);
  const notes = useMemo(
    () => mistakeJournal(data.attempts, journalCourses, kana),
    [data.attempts],
  );
  const { weak } = useMemo(
    () => insights(data.attempts, new Date()),
    [data.attempts],
  );
  const filtered = findTopics(query, group);
  function ask(text: string, task: Task = "Explain") {
    setRequest({ text, task });
    open("Device AI");
    document.querySelector(".nl h1")?.scrollIntoView();
  }
  return (
    <div className="stack">
      <div className="row">
        {(["Find a lesson", "Coach", "My mistakes", "Device AI"] as const).map(
          (t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => open(t)}>
              {t}
            </button>
          ),
        )}
      </div>
      {tab === "Coach" && <Coach ask={(text) => ask(text, "Quiz me")} />}
      {tab === "Find a lesson" && (
        <>
          <section className="panel">
            <label>
              Ask about grammar
              <input
                type="search"
                maxLength={200}
                value={query}
                placeholder="How do I ask for permission?"
                onChange={(e) => {
                  search(e.target.value);
                  limit(4);
                }}
              />
            </label>
            <div className="row">
              {[
                "は vs が",
                "に vs で",
                "て-form",
                "polite past",
                "can",
                "permission",
              ].map((sample) => (
                <button
                  key={sample}
                  onClick={() => {
                    search(sample);
                    filter("");
                    limit(4);
                  }}
                >
                  {sample}
                </button>
              ))}
            </div>
            <label>
              Topic
              <select
                value={group}
                onChange={(e) => {
                  filter(e.target.value);
                  limit(4);
                }}
              >
                <option value="">All topics</option>
                {grammarTopics.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </label>
            <small>
              Offline lesson search · {filtered.length} of {topics.length}{" "}
              matches ·{" "}
              {
                topics.filter((t) => recent.get("grammar:" + t.id)?.correct)
                  .length
              }{" "}
              latest answers correct
            </small>
            {!filtered.length && (
              <>
                <p>
                  No matching lesson. Try a shorter phrase or look up the word.
                </p>
                <ToolLink tool="words" params={{ q: query }}>
                  Search dictionary
                </ToolLink>
              </>
            )}
          </section>
          {filtered.slice(0, count).map((lesson) => (
            <Lesson key={lesson.id} lesson={lesson} ask={ask} />
          ))}
          {filtered.length > count && (
            <button onClick={() => limit(count + 4)}>Show more lessons</button>
          )}
        </>
      )}
      {tab === "My mistakes" && (
        <>
          <section className="panel">
            <h2>What to revisit</h2>
            {weak ? (
              <>
                <p>
                  You missed {weak.total - weak.correct} of {weak.total} most
                  recent items in {weak.name}. Try a few without hints.
                </p>
                <Link href={activities[weak.name] ?? "/review"} asChild>
                  <a className="btn primary">Practice {weak.name}</a>
                </Link>
              </>
            ) : (
              <p>Practice a lesson to see where you need help.</p>
            )}
            <small>
              Suggestions use saved answers on this browser. The list below
              covers the main lesson journal. Open the relevant study tool to
              retry other exercises.
            </small>
            <ToolLink tool="plan">See all skills</ToolLink>
          </section>
          {notes.slice(0, 8).map((note) => (
            <section className="panel" key={note.key}>
              <span className="overline">{note.skill}</span>
              <h2>{note.title}</h2>
              <p>{note.prompt}</p>
              <p>Your answer · {note.yourAnswer}</p>
              <strong>Model · {note.correctAnswer}</strong>
              <p>{note.feedback}</p>
              <div className="row">
                <Link href={note.href} asChild>
                  <a className="btn">Try again</a>
                </Link>
                <button
                  onClick={() =>
                    ask(
                      [
                        note.title,
                        note.prompt,
                        "I answered " + note.yourAnswer,
                        "Model answer " + note.correctAnswer,
                        note.feedback,
                      ].join("\n"),
                    )
                  }
                >
                  Ask device tutor
                </button>
              </div>
            </section>
          ))}
          {notes.length > 8 && (
            <Link href="/mistakes" asChild>
              <a className="btn">View full journal</a>
            </Link>
          )}
        </>
      )}
      {tab === "Device AI" && (
        <DeviceTutor
          source={request}
          weak={
            weak
              ? weak.name +
                " · " +
                weak.correct +
                " correct of " +
                weak.total +
                " recent items"
              : ""
          }
          leave={() => open("Find a lesson")}
        />
      )}
    </div>
  );
}
function DeviceTutor({
  source,
  weak,
  leave,
}: {
  source: Source;
  weak: string;
  leave: () => void;
}) {
  const [local, selectLocal] = useState(false);
  const [size, selectSize] = useState<Size>("Compact");
  const [engine] = useState(() => new WebTutor());
  const [erasing, setErasing] = useState(false);
  const [removed, setRemoved] = useState("");
  const supported = typeof navigator !== "undefined" && "gpu" in navigator;
  const [state, setState] = useState("checking");
  const [message, warn] = useState("");
  const [mode, select] = useState<Task>(source.task);
  const [defaultLevel] = useStored("level", "N5");
  const [level, band] = useState(defaultLevel);
  const [draft] = useStored<Entry | null>("draft", null);
  const [question, edit] = useState(source.text.slice(0, 1200));
  const [include, attach] = useState(false);
  const [pending, busy] = useState(false);
  const [progress, update] = useState<number>();
  const [history, setHistory] = useState<Exchange[]>([]);
  const controller = useRef<AbortController | null>(null);
  const refs = findTopics(question).slice(0, 2);
  const api = deviceModel();
  useEffect(() => {
    let alive = true;
    async function check() {
      try {
        const status = await api?.availability(languageOptions);
        if (alive) setState(status ?? "unavailable");
      } catch {
        if (alive) setState("unavailable");
      }
    }
    void check();
    return () => {
      alive = false;
      void engine.release();
      controller.current?.abort();
    };
  }, []);
  function clear() {
    controller.current?.abort();
    controller.current = null;
    setHistory([]);
    busy(false);
    update(undefined);
    edit("");
    warn("");
    attach(false);
  }
  async function send() {
    if ((!local && !api) || pending || !question.trim()) return;
    const ctrl = new AbortController();
    controller.current = ctrl;
    const prompt = makePrompt(
      mode,
      level,
      question,
      refs,
      history,
      include ? weak : undefined,
    );
    busy(true);
    warn("");
    try {
      setRemoved("");
      const reply = local
        ? await engine.reply(size, prompt, ctrl.signal, update)
        : await generate(api!, prompt, ctrl.signal, update);
      if (!ctrl.signal.aborted) {
        setHistory([...history, { prompt: question, reply }].slice(-10));
        edit("");
        if (!local) setState("available");
      }
    } catch {
      if (!ctrl.signal.aborted)
        warn(
          local
            ? "The downloaded tutor couldn’t start or answer. Check WebGPU support, storage, connection and available memory. Try Compact or offline practice."
            : "The device model couldn’t answer. Try a shorter question or use offline lessons.",
        );
    } finally {
      if (controller.current === ctrl) {
        busy(false);
        update(undefined);
        controller.current = null;
      }
    }
  }
  return (
    <section className="panel">
      <h2>Optional device tutor</h2>
      <p>
        Choose a model that runs on this device. Answers can be inaccurate.
        Check them against the lessons. AI replies never change scores.
      </p>
      <div className="row">
        {["Built-in model", "Open model"].map((title, i) => (
          <button
            key={title}
            aria-pressed={local === !!i}
            disabled={pending || erasing}
            onClick={() => {
              if (local !== !!i) {
                void engine.release();
                selectLocal(!!i);
                setHistory([]);
                setRemoved("");
                warn("");
              }
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {local && (
        <>
          <p>
            WebLLM runs Qwen3 using WebGPU. Asking your first question downloads
            model files from Hugging Face and MLC’s GitHub repository. Allow
            several hundred MB to over 1 GB of data, plus working memory. Your
            chat stays here.
          </p>
          <label>
            Model size
            <select
              value={size}
              disabled={pending || erasing}
              onChange={(e) => {
                void engine.release();
                selectSize(e.target.value as Size);
                setHistory([]);
                warn("");
                setRemoved("");
              }}
            >
              <option value="Compact">Compact · Qwen3 0.6B</option>
              <option value="Standard">Standard · Qwen3 1.7B</option>
            </select>
          </label>
          <div className="row">
            <button
              disabled={pending || erasing}
              onClick={async () => {
                setErasing(true);
                try {
                  await engine.release();
                  await erase(size);
                  setRemoved("Removed cached model files.");
                } catch {
                  setRemoved("Couldn’t clear model files. Check site storage.");
                } finally {
                  setErasing(false);
                }
              }}
            >
              Remove saved model
            </button>
            <a href="/reference/llm-0.2.89/license.txt">WebLLM license</a>
          </div>
          {removed && <small role="status">{removed}</small>}
        </>
      )}
      {local && !supported ? (
        <>
          <p>
            This browser doesn’t expose WebGPU. Try another browser or use
            offline practice.
          </p>
          <button onClick={leave}>Use offline lessons</button>
        </>
      ) : !local && state === "checking" ? (
        <p role="status">Checking this browser…</p>
      ) : !local && state === "unavailable" ? (
        <>
          <p role="status">
            This browser doesn’t offer a compatible Japanese model. The offline
            grammar finder, explanations and personalized practice still work.
          </p>
          <button className="primary" onClick={leave}>
            Use offline lessons
          </button>
          <ToolLink tool="journal">Check my writing</ToolLink>
        </>
      ) : (
        <>
          <label>
            Activity
            <select
              value={mode}
              disabled={pending}
              onChange={(e) => {
                select(e.target.value as Task);
                setHistory([]);
              }}
            >
              {Object.keys(tasks).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Practice level
            <select
              value={level}
              disabled={pending}
              onChange={(e) => band(e.target.value)}
            >
              {levels.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <p className="sub">
            The model receives the text below, up to two matched lesson examples
            and the last three exchanges. This page clears the chat when you
            leave. No API key or remote tutor service is used.
          </p>
          {history.map((h, i) => (
            <div className="stack" key={i}>
              <strong>You</strong>
              <p className="preserve">{h.prompt}</p>
              <div className="inset stack">
                <strong>AI response · verify with a lesson</strong>
                <p className="preserve">{h.reply}</p>
              </div>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <label>
              Your message
              <textarea
                disabled={pending}
                rows={4}
                maxLength={1200}
                value={question}
                onChange={(e) => edit(e.target.value)}
                placeholder="What is the difference between に and で?"
              />
            </label>
            {!pending && <TypeKana value={question} change={edit} />}
            {draft?.body && mode === "Correct my writing" && (
              <button
                type="button"
                disabled={pending}
                onClick={() => edit(draft.body.slice(0, 1200))}
              >
                Insert draft (up to 1,200 characters)
              </button>
            )}
            {weak && (
              <label>
                <input
                  type="checkbox"
                  disabled={pending}
                  checked={include}
                  onChange={() => attach(!include)}
                />{" "}
                Include my weak skill · {weak}
              </label>
            )}
            {!!question.trim() && !!refs.length && (
              <small>
                Matching lessons · {refs.map((r) => r.title).join(", ")}
              </small>
            )}
            {!local && state !== "available" && (
              <p>
                Your browser may need a large model download and free disk
                space. Start on Wi-Fi.
              </p>
            )}
            <div className="row">
              {pending ? (
                <>
                  <span role="status">
                    {progress === undefined
                      ? "Working…"
                      : "Loading model " + progress + "%"}
                  </span>
                  <button
                    type="button"
                    onClick={() => controller.current?.abort()}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  disabled={!question.trim() || erasing}
                  className="primary"
                >
                  {local
                    ? engine.engine
                      ? "Ask downloaded tutor"
                      : "Load Qwen3 and ask"
                    : state === "available"
                      ? "Ask on device"
                      : "Load model and ask"}
                </button>
              )}
              <button type="button" onClick={clear}>
                Clear chat
              </button>
            </div>
            {message && <p role="alert">{message}</p>}
          </form>
        </>
      )}
    </section>
  );
}
