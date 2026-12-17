import { useEffect, useMemo, useRef, useState } from "react";
import { useVoiceRecording } from "../useVoiceRecording";
import { useStudy } from "../study";
import { dialogueGroups } from "../dialogueAudio";
import { playClip } from "../audio";
import { TypeKana } from "./TypeKana";
import { lastTries, shuffled } from "./cards";
import { scenarios, type Turn, matchesModel, replyDiff } from "./scenarios";
import { useRecorder, useSpeech, download } from "./browser";
import { ToolLink, AddCard, Voice } from "./ui";

const audio = new Map<string, number>(
  dialogueGroups.flatMap((g) =>
    g.lessons.map((t) => [t.id, t.answerAudio] as const),
  ),
);
const modes = ["Choose", "Type", "Speak"] as const;
type Mode = (typeof modes)[number];

export function Microphone() {
  const mic = useVoiceRecording();
  return (
    <div className="stack">
      <div className="row">
        {mic.phase === "idle" ? (
          <button onClick={mic.start}>
            {mic.uri ? "Record again" : "Record reply"}
          </button>
        ) : mic.phase === "recording" ? (
          <button className="primary" onClick={mic.stop}>
            Stop recording
          </button>
        ) : (
          <span role="status">
            {mic.phase === "requesting"
              ? "Waiting for microphone…"
              : "Preparing playback…"}
          </span>
        )}
        {mic.phase !== "idle" && <button onClick={mic.reset}>Cancel</button>}
        {mic.uri && <button onClick={mic.reset}>Discard recording</button>}
      </div>
      {mic.uri && <audio controls src={mic.uri} aria-label="Your recording" />}
      <small>
        Up to 15 seconds. Audio stays on this device and is discarded when you
        leave this exercise.
      </small>
      {mic.error && <p role="alert">{mic.error}</p>}
    </div>
  );
}

function Reply({
  turn,
  mode,
  done,
}: {
  turn: Turn;
  mode: Mode;
  done: (correct: boolean) => void;
}) {
  const [guess, edit] = useState("");
  const [result, setResult] = useState<boolean>();
  const [model, reveal] = useState(false);
  const [notice, warn] = useState("");
  const [showEN, toggle] = useState(false);
  const { record, error, saving } = useRecorder();
  const voice = useSpeech();
  const clip = useRef<AbortController | null>(null);
  const options = useMemo(() => shuffled(turn.choices), [turn]);
  useEffect(() => () => clip.current?.abort(), []);
  async function listen(rate: number) {
    voice.stop();
    warn("");
    clip.current?.abort();
    const resource = audio.get(turn.id);
    if (!resource) return voice.speak(turn.reading, rate);
    const ctrl = new AbortController();
    clip.current = ctrl;
    try {
      await playClip(resource, { rate, signal: ctrl.signal });
    } catch {
      if (!ctrl.signal.aborted)
        warn("This audio couldn’t play. Try reading the example aloud.");
    }
  }
  async function grade(response: string, correct: boolean) {
    if (saving || result !== undefined) return;
    const success = await record(
      "roleplay:" + turn.id,
      mode === "Speak"
        ? correct
          ? "Self-check passed"
          : "Needs practice"
        : response,
      correct,
      mode === "Choose" ? "recognition" : "recall",
    );
    if (success) {
      setResult(correct);
      edit(response);
      reveal(true);
    }
  }
  return (
    <>
      <div className="inset stack">
        <span className="overline">Your partner</span>
        <p className="jp" lang="ja">
          {turn.japanese}
        </p>
        <div className="row">
          <Voice text={turn.japanese} />
          <button onClick={() => toggle(!showEN)}>
            {showEN ? "Hide English" : "Show English"}
          </button>
        </div>
        {(showEN || model) && <p>{turn.english}</p>}
      </div>
      <h3>{mode === "Choose" ? turn.prompt : turn.answerEnglish}</h3>
      {mode === "Choose" && (
        <div className="choices">
          {options.map((o) => (
            <button
              disabled={saving || result !== undefined}
              key={o}
              lang="ja"
              className={
                result === undefined
                  ? ""
                  : o === turn.answer
                    ? "right"
                    : o === guess
                      ? "miss"
                      : ""
              }
              onClick={() => void grade(o, o === turn.answer)}
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {mode === "Type" && !model && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (guess.trim()) void grade(guess, matchesModel(turn, guess));
          }}
        >
          <label>
            Type the model reply
            <input
              lang="ja"
              maxLength={140}
              value={guess}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <TypeKana value={guess} change={edit} />
          <small>
            Try kanji or kana. This checks one model reply. Other responses may
            also fit.
          </small>
          <div className="row">
            <button className="primary" disabled={saving || !guess.trim()}>
              Compare reply
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void grade("—", false)}
            >
              Show model
            </button>
          </div>
        </form>
      )}
      {mode === "Speak" && (
        <>
          <p>
            Say the English line in Japanese. You can record it to compare your
            timing with the example.
          </p>
          <Microphone />
          {!model && (
            <button className="primary" onClick={() => reveal(true)}>
              Compare with model
            </button>
          )}
        </>
      )}
      {model && (
        <section className="inset stack">
          {result !== undefined && (
            <strong role="status">
              {result
                ? mode === "Speak"
                  ? "Marked as confident"
                  : "Matches the model"
                : "Review this reply"}
            </strong>
          )}
          {mode === "Type" && !result && guess !== "—" && (
            <p>
              Your reply · {guess}
              <br />
              {replyDiff(
                /[一-龯]/u.test(guess) ? turn.answer : turn.reading,
                guess,
              )}
            </p>
          )}
          <p className="jp" lang="ja">
            {turn.answer}
          </p>
          {turn.reading !== turn.answer && <p lang="ja">{turn.reading}</p>}
          <p>{turn.answerEnglish}</p>
          <p>{turn.feedback}</p>
          <div className="row">
            <button onClick={() => listen(1)}>Hear model</button>
            <button onClick={() => listen(0.7)}>Slow model</button>
            <AddCard
              deck="Roleplay"
              front={turn.answer}
              reading={turn.reading}
              back={turn.answerEnglish}
              note={turn.japanese}
            />
          </div>
          {(notice || voice.error) && (
            <p role="alert">{notice || voice.error}</p>
          )}
          {result === undefined && mode === "Speak" && (
            <>
              <p>
                Did you convey the meaning and keep the long vowels and pauses?
                Rate your own reply.
              </p>
              <div className="row">
                <button onClick={() => void grade("", false)} disabled={saving}>
                  Needs work
                </button>
                <button
                  className="primary"
                  onClick={() => void grade("", true)}
                  disabled={saving}
                >
                  I said it
                </button>
              </div>
            </>
          )}
        </section>
      )}
      {error && <p role="alert">{error}</p>}
      {result !== undefined && (
        <button className="primary" onClick={() => done(result)}>
          Continue
        </button>
      )}
    </>
  );
}
export function Roleplay() {
  const { data } = useStudy();
  const latest = lastTries(data.attempts);
  const [scene, select] = useState(scenarios[0].id);
  const [mode, setMode] = useState<Mode>("Choose");
  const [round, startRound] = useState<Turn[]>([]);
  const [index, move] = useState(0);
  const [misses, add] = useState<Turn[]>([]);
  const group = scenarios.find((s) => s.id === scene)!;
  const turn = round[index];
  const weak = scenarios.flatMap((s) =>
    s.lessons.filter((t) => latest.get("roleplay:" + t.id)?.correct === false),
  );
  function start(set: Turn[]) {
    startRound(set);
    move(0);
    add([]);
  }
  if (!round.length)
    return (
      <section className="panel">
        <h2>Practice a conversation</h2>
        <ToolLink tool="voice">Practice rhythm and pronunciation</ToolLink>
        <label>
          Situation
          <select value={scene} onChange={(e) => select(e.target.value)}>
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ·{" "}
                {
                  s.lessons.filter(
                    (t) => latest.get("roleplay:" + t.id)?.correct,
                  ).length
                }
                /{s.lessons.length}
              </option>
            ))}
          </select>
        </label>
        <div className="row">
          {modes.map((m) => (
            <button
              key={m}
              aria-pressed={m === mode}
              onClick={() => setMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <p>
          {mode === "Choose"
            ? "Pick the reply that suits the situation."
            : mode === "Type"
              ? "Translate the English prompt into Japanese. Use the kana converter if you type in romaji."
              : "Say your reply, play it back, then compare with the example and rate yourself."}
        </p>
        <button className="primary" onClick={() => start(group.lessons)}>
          Start conversation
        </button>
        {weak.length > 0 && (
          <button onClick={() => start(weak)}>
            Review weak replies ({weak.length})
          </button>
        )}
        <details>
          <summary>Phrasebook and cultural notes</summary>
          <div className="stack">
            {group.lessons.map((t) => (
              <div key={t.id} className="inset stack">
                <h3>{t.answer}</h3>
                <p>{t.answerEnglish}</p>
                <p>{t.feedback}</p>
                <Voice text={t.reading} />
              </div>
            ))}
          </div>
        </details>
      </section>
    );
  if (!turn)
    return (
      <section className="panel">
        <h2>
          {round.length - misses.length} of {round.length}{" "}
          {mode === "Speak" ? "confident" : "matched"}
        </h2>
        {round.map((t) => (
          <div className="stack" key={t.id}>
            <strong>
              {misses.includes(t) ? "Try again" : "✓"} · {t.english}
            </strong>
            <p lang="ja">{t.answer}</p>
            <p>{t.feedback}</p>
          </div>
        ))}
        <div className="row">
          {!!misses.length && (
            <button className="primary" onClick={() => start(misses)}>
              Practice misses
            </button>
          )}
          <button onClick={() => start([])}>Choose situation</button>
          <button
            onClick={() =>
              download(
                round
                  .map((t) =>
                    [
                      t.japanese,
                      t.english,
                      t.answer,
                      t.reading,
                      t.answerEnglish,
                      t.feedback,
                    ].join("\n"),
                  )
                  .join("\n\n"),
                "roleplay.txt",
              )
            }
          >
            Download dialogue
          </button>
        </div>
      </section>
    );
  return (
    <section className="panel">
      <div className="row spread">
        <span className="overline">
          Turn {index + 1} of {round.length} · {mode}
        </span>
        <button onClick={() => start([])}>Leave</button>
      </div>
      <progress
        max={round.length}
        value={index}
        aria-label="Conversation progress"
      />
      <Reply
        key={turn.id}
        turn={turn}
        mode={mode}
        done={(ok) => {
          if (!ok) add([...misses, turn]);
          move(index + 1);
        }}
      />
    </section>
  );
}
