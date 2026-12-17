import { Asset } from "expo-asset";
import { useState, useRef, useEffect } from "react";
import { Link } from "expo-router";
import { useVoiceRecording } from "../useVoiceRecording";
import { dialogueGroups } from "../dialogueAudio";
import { soundComparisons } from "../soundRules";
import { morae, chart, analyze, type Analysis } from "./soundAnalysis";
import { Transcribe } from "./Transcribe";
import { useStored, uniqueId } from "./browser";
import { ToolLink } from "./ui";
const sounds = [
  ...soundComparisons.flatMap((c) =>
    c.words.map((w) => ({
      id: "contrast-" + w.reading,
      text: w.kana,
      meaning: w.meaning,
      guide: c.explanation,
      clip: w.audio,
    })),
  ),
  ...dialogueGroups.flatMap((g) =>
    g.lessons.map((t) => ({
      id: t.id,
      text: t.answer,
      meaning: t.answerEnglish,
      guide: t.feedback,
      clip: t.answerAudio,
    })),
  ),
];
type Sound = (typeof sounds)[number];
type Rating = { id: string; key: string; at: number; confident: boolean };
function Graph({ info, label }: { info: Analysis; label: string }) {
  const d = chart(info);
  if (!info.duration)
    return (
      <small>
        There wasn’t enough audible sound to measure. Try a quieter room or move
        closer.
      </small>
    );
  return (
    <div className="stack">
      <div className="row spread">
        <strong>{label}</strong>
        <span>
          {info.duration.toFixed(2)} s · {info.pauses} quiet gaps
        </span>
      </div>
      <svg
        viewBox="0 0 500 116"
        role="img"
        aria-label={label + " volume and relative pitch over time"}
      >
        <path d="M0 40H500" stroke="var(--line)" strokeDasharray="6 6" />
        <path
          d={d.volume}
          stroke="var(--accent)"
          strokeWidth="3.5"
          fill="none"
        />
        <path
          d={d.pitch}
          stroke="var(--clay)"
          strokeWidth="3"
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
      {info.peaks && (
        <small>Strong peaks may mean the microphone is clipping.</small>
      )}
      {!info.median && <small>No steady pitch detected.</small>}
    </div>
  );
}
function Pace({ text }: { text: string }) {
  const beats = morae(text);
  const [bpm, pace] = useState(120);
  const [active, beat] = useState(-1);
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    if (!cycle) return;
    let i = 0;
    beat(0);
    const timer = setInterval(() => {
      i++;
      if (i >= beats.length) {
        beat(-1);
        clearInterval(timer);
      } else beat(i);
    }, 60000 / bpm);
    return () => clearInterval(timer);
  }, [cycle]);
  return (
    <div className="stack">
      <div className="row">
        {beats.map((s, n) => (
          <b
            key={n}
            className={"mora" + (active === n ? " current" : "")}
            lang="ja"
          >
            {s}
          </b>
        ))}
      </div>
      <small>
        {beats.length} morae · Count each box as one beat, including small っ,
        ん and ー. Practice slowly first. Natural speech can vary.
      </small>
      <div className="row">
        <button
          onClick={() => {
            if (active !== -1) {
              beat(-1);
              setCycle(0);
            } else setCycle(cycle + 1);
          }}
        >
          {active !== -1 ? "Stop beats" : "Follow the beats"}
        </button>
        <label>
          Tempo
          <select
            value={bpm}
            disabled={active !== -1}
            onChange={(e) => pace(+e.target.value)}
          >
            {[90, 120, 150, 180, 240].map((n) => (
              <option key={n} value={n}>
                {n} bpm
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
function Session({
  sound,
  rate,
}: {
  sound: Sound;
  rate: (value: boolean) => boolean;
}) {
  const mic = useVoiceRecording();
  const [model, setModel] = useState<Analysis>();
  const [own, setOwn] = useState<Analysis>();
  const [slow, speed] = useState(false);
  const [error, fail] = useState("");
  const [pending, wait] = useState(false);
  const [rated, mark] = useState(false);
  const main = useRef<HTMLAudioElement>(null);
  const mine = useRef<HTMLAudioElement>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const url = Asset.fromModule(sound.clip).uri;
  function reset() {
    controller.current?.abort();
    setOwn(undefined);
    wait(false);
    mark(false);
    fail("");
    main.current?.pause();
    mine.current?.pause();
    mic.reset();
  }
  async function compare() {
    if (!mic.uri || pending) return;
    const ctrl = new AbortController();
    controller.current = ctrl;
    let context: AudioContext | undefined;
    try {
      wait(true);
      fail("");
      context = new AudioContext();
      const read = async (url: string) => {
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw Error();
        const buffer = await context!.decodeAudioData(await res.arrayBuffer());
        return analyze(buffer.getChannelData(0), buffer.sampleRate);
      };
      const first = model ?? (await read(url));
      const second = await read(mic.uri);
      if (!ctrl.signal.aborted) {
        setModel(first);
        setOwn(second);
      }
    } catch {
      if (!ctrl.signal.aborted)
        fail(
          "This browser couldn’t measure the clips. Use the playback controls to compare.",
        );
    } finally {
      if (context) void context.close().catch(() => {});
      if (!ctrl.signal.aborted) wait(false);
    }
  }
  return (
    <div className="stack">
      <section className="panel">
        <span className="jp" lang="ja">
          {sound.text}
        </span>
        <p>{sound.meaning}</p>
        <audio
          controls
          aria-label="Example recording"
          ref={main}
          src={url}
          onPlay={() => mine.current?.pause()}
        />
        <label>
          <input
            type="checkbox"
            checked={slow}
            onChange={(e) => {
              speed(e.target.checked);
              if (main.current)
                main.current.playbackRate = e.target.checked ? 0.75 : 1;
            }}
          />{" "}
          Listen at 75% speed
        </label>
        <Pace text={sound.text} />
        <p className="inset">{sound.guide}</p>
      </section>
      <section className="panel">
        <h2>Your turn</h2>
        <p>
          Listen, record the line and compare. Your audio stays on this device
          and clears when you change phrases or leave.
        </p>
        <div className="row">
          {mic.phase === "idle" ? (
            <button
              className="primary"
              onClick={() => {
                reset();
                void mic.start();
              }}
            >
              {mic.uri ? "Record again" : "Record my voice"}
            </button>
          ) : mic.phase === "recording" ? (
            <button className="primary" onClick={mic.stop}>
              Stop recording
            </button>
          ) : (
            <p role="status">
              {mic.phase === "requesting"
                ? "Waiting for microphone…"
                : "Preparing clip…"}
            </p>
          )}
          {mic.phase !== "idle" && <button onClick={reset}>Cancel</button>}
          {mic.uri && <button onClick={reset}>Discard clip</button>}
        </div>
        {mic.uri && (
          <>
            <audio
              controls
              src={mic.uri}
              ref={mine}
              aria-label="Your recording"
              onPlay={() => main.current?.pause()}
            />
            <button disabled={pending} onClick={compare}>
              {pending ? "Measuring…" : "Compare timing and pitch"}
            </button>
          </>
        )}
        {(mic.error || error) && <p role="alert">{mic.error || error}</p>}
        {model && own && (
          <>
            <Graph info={model} label="Example" />
            <Graph info={own} label="Your recording" />
            {own.duration > 0 && model.duration > 0 && (
              <p>
                Your audio is{" "}
                {Math.abs(model.duration - own.duration).toFixed(2)} s{" "}
                {own.duration >= model.duration ? "longer" : "shorter"} than the
                example at normal speed. {own.silence.toFixed(2)} s of your clip
                fell in quiet gaps.
              </p>
            )}
            <small>
              Green bars show volume. The upper line estimates pitch relative to
              each speaker’s median. Each chart fits its own clip. Quiet gaps of
              0.2 s or more count between audible sounds. Noise and unvoiced
              sounds can affect both measures. Use this as a listening aid.
            </small>
          </>
        )}
        <Transcribe />
        {!rated ? (
          <>
            <h3>How did it feel?</h3>
            <div className="row">
              <button onClick={() => mark(rate(false))}>
                Needs another try
              </button>
              <button onClick={() => mark(rate(true))}>Confident</button>
            </div>
          </>
        ) : (
          <p role="status">Self-rating saved.</p>
        )}
      </section>
    </div>
  );
}
export function Pronunciation() {
  const [id, choose] = useState(sounds[0].id);
  const [log, save, error] = useStored<Rating[]>("voiceLog", []);
  const sound = sounds.find((s) => s.id === id) ?? sounds[0];
  const latest = new Map(log.map((l) => [l.key, l.confident]));
  const missed = sounds.filter((s) => latest.get(s.id) === false);
  return (
    <div className="stack">
      <section className="panel">
        <label>
          Practice phrase
          <select value={sound.id} onChange={(e) => choose(e.target.value)}>
            {sounds.map((s) => (
              <option key={s.id} value={s.id}>
                {s.text} · {s.meaning}
              </option>
            ))}
          </select>
        </label>
        <div className="row spread">
          <button
            onClick={() =>
              choose(
                sounds[
                  (sounds.indexOf(sound) + sounds.length - 1) % sounds.length
                ].id,
              )
            }
          >
            Previous phrase
          </button>
          <button
            onClick={() =>
              choose(sounds[(sounds.indexOf(sound) + 1) % sounds.length].id)
            }
          >
            Next phrase
          </button>
        </div>
      </section>
      <Session
        key={id}
        sound={sound}
        rate={(confident) =>
          save((old) =>
            [
              ...old,
              { id: uniqueId(), key: id, at: Date.now(), confident },
            ].slice(-250),
          )
        }
      />
      {error && <p role="alert">{error}</p>}
      <section className="panel">
        <h2>Speaking log</h2>
        <p>
          {Array.from(latest.values()).filter(Boolean).length} of{" "}
          {sounds.length} phrases marked confident · {log.length} saved ratings
        </p>
        {!!missed.length && (
          <div className="row">
            {missed.map((s) => (
              <button key={s.id} onClick={() => choose(s.id)}>
                Retry {s.text}
              </button>
            ))}
          </div>
        )}
        <details>
          <summary>Recent ratings</summary>
          {log
            .slice(-10)
            .reverse()
            .map((l) => (
              <p key={l.id}>
                {new Date(l.at).toLocaleDateString()} ·{" "}
                {sounds.find((s) => s.id === l.key)?.text} ·{" "}
                {l.confident ? "Confident" : "Try again"}
              </p>
            ))}
        </details>
        <div className="row">
          <Link href="/sound-listening" asChild>
            <a className="btn">Sound quiz</a>
          </Link>
          <ToolLink tool="speak">Roleplay</ToolLink>
        </div>
      </section>
    </div>
  );
}
