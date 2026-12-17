import { useLocalSearchParams } from "expo-router";
import { stories, storyWords } from "./stories";
import { TypeKana } from "./TypeKana";
import { useEffect, useMemo, useRef, useState } from "react";
import { reading } from "../reading";
import { glossaryEntries } from "../glossaryEntries";
import { questions } from "./examBank";
import { shuffled, clean } from "./cards";
import { type Word, Credits } from "./Reference";
import { AddCard, useData, Voice, ToolLink } from "./ui";
import {
  useSpeech,
  useRecorder,
  useStored,
  download,
  uniqueId,
} from "./browser";
import {
  type Book,
  type Bookmark,
  type Cue,
  type Piece,
  annotate,
  wordIndex,
  cueAt,
  timecode,
  parseDocument,
  textLimit,
} from "./immersion";

const shelf: Book[] = [
  ...reading.map((r) => ({
    id: r.id,
    title: r.title,
    cues: parseDocument(r.passage.standardJapanese),
    translation: r.passage.english,
  })),
  ...stories.map((story) => story.book),
  ...questions
    .filter((q) => q.section === "Reading")
    .map((q, i) => ({
      id: q.id,
      title: q.level + " · Passage " + ((i % 3) + 1),
      cues: parseDocument(q.passage!),
    })),
];
type Quiz = {
  id: string;
  prompt: string;
  choices: readonly string[];
  answer: string;
  feedback: string;
};
function exercises(book: Book): Quiz[] {
  const story = stories.find((s) => s.book.id === book.id);
  if (story)
    return [{ ...story.check, choices: shuffled(story.check.choices) }];
  const r = reading.find((v) => v.id === book.id);
  if (r)
    return r.lessons.map((l) => ({
      ...l,
      id: "reading:" + l.id,
      choices: shuffled(l.choices),
    }));
  const q = questions.find((v) => v.id === book.id);
  return q
    ? [
        {
          ...q,
          id: "story:" + q.id,
          choices: shuffled(q.choices),
          feedback: q.reason,
        },
      ]
    : [];
}
function Comprehension({ item }: { item: Quiz }) {
  const { record, error, saving } = useRecorder();
  const [result, setResult] = useState("");
  return (
    <div className="stack">
      <h3>{item.prompt}</h3>
      <div className="choices">
        {item.choices.map((c) => (
          <button
            key={c}
            className={
              !result
                ? ""
                : c === item.answer
                  ? "right"
                  : result === c
                    ? "miss"
                    : ""
            }
            disabled={saving || !!result}
            onClick={async () => {
              if (await record(item.id, c, c === item.answer)) setResult(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      {result && (
        <p role="status">
          {result === item.answer
            ? "Correct. "
            : "Answer · " + item.answer + ". "}
          {item.feedback}
        </p>
      )}
      {error && <small role="alert">{error}</small>}
    </div>
  );
}

export function Reader() {
  const [books, saveBooks, bookError] = useStored<Book[]>("books", []);
  const [current, select] = useStored("book", shelf[0].id);
  const { band, topic } = useLocalSearchParams<{
    band?: string;
    topic?: string;
  }>();
  useEffect(() => {
    const pick = stories.find((s) => s.id === topic);
    if (pick) select(pick.book.id);
  }, [topic]);
  useEffect(() => {
    if (!band) return;
    const entry = shelf.find((b) => b.id.startsWith("exam:" + band + ":"));
    if (entry && !current.startsWith("exam:" + band + ":")) select(entry.id);
  }, [band]);
  const [marks, saveMarks, markError] = useStored<Record<string, Bookmark>>(
    "bookmarks",
    {},
  );
  const [name, setName] = useState("");
  const [input, edit] = useState("");
  const [issue, warn] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [words, status] = useData<Word[]>("words");
  const index = useMemo(
    () => wordIndex([...glossaryEntries, ...storyWords], words ?? []),
    [words],
  );
  const book = [...books, ...shelf].find((b) => b.id === current) ?? shelf[0];
  const mark = marks[book.id] ?? { index: 0, notes: "", completed: false };
  const questions = useMemo(() => exercises(book), [book.id]);
  const upload = useRef<HTMLDetailsElement>(null);
  function add(text: string, title: string, subtitles: boolean) {
    try {
      const cues = parseDocument(text, subtitles);
      const next = {
        id: uniqueId(),
        title: (title.trim() || cues[0].text).slice(0, 80),
        cues,
      };
      if (saveBooks((old) => [next, ...old])) {
        select(next.id);
        edit("");
        setName("");
        warn("");
        setConfirm(false);
        if (upload.current) upload.current.open = false;
      }
    } catch (e) {
      warn(e instanceof Error ? e.message : "This file couldn’t be read.");
    }
  }
  function update(patch: Partial<Bookmark>) {
    saveMarks((old) => ({
      ...old,
      [book.id]: { ...mark, ...old[book.id], ...patch },
    }));
  }
  function remove() {
    if (!saveBooks((old) => old.filter((b) => b.id !== book.id))) return;
    saveMarks((old) =>
      Object.fromEntries(Object.entries(old).filter(([id]) => id !== book.id)),
    );
    select(shelf[0].id);
    setConfirm(false);
  }
  return (
    <div className="stack">
      <div className="panel">
        <label>
          Bookshelf
          <select
            value={book.id}
            onChange={(e) => {
              select(e.target.value);
              setConfirm(false);
            }}
          >
            {!!books.length && (
              <optgroup label="My texts">
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {marks[b.id]?.completed ? "✓ " : ""}
                    {b.title}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Guided reading">
              {shelf.map((b) => (
                <option key={b.id} value={b.id}>
                  {marks[b.id]?.completed ? "✓ " : ""}
                  {b.title}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <div className="row">
          <ToolLink tool="scan">Scan a photo</ToolLink>
          {stories.some((s) => s.book.id === book.id) ? (
            <ToolLink tool="stories" params={{ topic: book.id.slice(6) }}>
              Story vocabulary and quiz
            </ToolLink>
          ) : (
            <ToolLink tool="stories">Browse short stories</ToolLink>
          )}
        </div>
        <details ref={upload}>
          <summary>Add text or subtitles</summary>
          <div className="stack">
            <p>
              Save your own Japanese text, SRT or WebVTT captions in this
              browser. Files stay on your device. Use UTF-8 and up to 100,000
              characters.
            </p>
            <label>
              Title
              <input
                maxLength={80}
                value={name}
                placeholder="My story"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Japanese text
              <textarea
                rows={5}
                lang="ja"
                value={input}
                maxLength={textLimit}
                onChange={(e) => edit(e.target.value)}
              />
            </label>
            <button
              className="primary"
              disabled={!input.trim()}
              onClick={() => add(input, name, false)}
            >
              Add to shelf
            </button>
            <label>
              Open a text or subtitle file
              <input
                type="file"
                accept=".txt,.srt,.vtt"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (f.size > textLimit * 4)
                    return warn("Choose a smaller text or subtitle file.");
                  try {
                    add(
                      await f.text(),
                      name || f.name,
                      /\.(srt|vtt)$/i.test(f.name),
                    );
                  } catch {
                    warn("Couldn’t read that file.");
                  }
                }}
              />
            </label>
            {issue && <small role="alert">{issue}</small>}
          </div>
        </details>
        {books.some((b) => b.id === book.id) && (
          <div className="row">
            {confirm ? (
              <>
                <span>Remove this text and its notes?</span>
                <button onClick={remove}>Remove text</button>
                <button onClick={() => setConfirm(false)}>Keep it</button>
              </>
            ) : (
              <button onClick={() => setConfirm(true)}>
                Remove from shelf
              </button>
            )}
          </div>
        )}
        {(bookError || markError) && (
          <p role="alert">{bookError || markError}</p>
        )}
        {!words && status}
      </div>
      <Passage
        key={book.id}
        book={book}
        mark={mark}
        update={update}
        lexicon={index}
      />
      {questions.length > 0 && (
        <section className="panel" key={book.id + "-check"}>
          <h2>Check your understanding</h2>
          {questions.map((q) => (
            <Comprehension key={q.id} item={q} />
          ))}
        </section>
      )}
      <div className="panel">
        <label>
          Reading notes
          <textarea
            rows={3}
            maxLength={4000}
            value={mark.notes}
            onChange={(e) => update({ notes: e.target.value })}
          />
        </label>
        <div className="row">
          <button onClick={() => update({ completed: !mark.completed })}>
            {mark.completed ? "✓ Finished · Reopen" : "Mark as finished"}
          </button>
          <button
            onClick={() =>
              download(
                [
                  book.title,
                  book.cues.map((c) => c.text).join("\n"),
                  book.translation,
                  mark.notes,
                ]
                  .filter(Boolean)
                  .join("\n\n"),
                "reading-notes.txt",
              )
            }
          >
            Download with notes
          </button>
        </div>
        <ToolLink tool="decks">Practice saved cards</ToolLink>
      </div>
      <Credits />
    </div>
  );
}

type PassageProps = {
  book: Book;
  mark: Bookmark;
  update: (patch: Partial<Bookmark>) => void;
  lexicon: ReturnType<typeof wordIndex>;
};
function Passage({ book, mark, update, lexicon }: PassageProps) {
  const [ruby, show] = useStored("ruby", true);
  const [selected, pick] = useState<Piece>();
  const [translation, setTranslation] = useState("");
  const [audioFile, setAudio] = useState("");
  const [loop, setLoop] = useState(false);
  const [rate, speed] = useState(1);
  const [issue, warn] = useState("");
  const [hide, cover] = useState(false);
  const [guess, edit] = useState("");
  const [dictation, answer] = useState<string>();
  const player = useRef<HTMLVideoElement>(null);
  const { speak, playing, stop, error } = useSpeech();
  const recorder = useRecorder();
  const cues = book.cues;
  const at = Math.min(mark.index, cues.length - 1);
  const cue = cues[at];
  const timed = typeof cue.start === "number";
  const pieces = useMemo(
    () => annotate(cue.text, lexicon),
    [lexicon, cue.text],
  );
  useEffect(
    () => () => {
      if (audioFile) URL.revokeObjectURL(audioFile);
    },
    [audioFile],
  );
  function go(to: number, seek = true) {
    if (to < 0 || to >= cues.length) return;
    if (seek && player.current && timed)
      player.current.currentTime = cues[to].start!;
    stop();
    pick(undefined);
    edit("");
    answer(undefined);
    setTranslation("");
    update({ index: to });
  }
  async function play() {
    const el = player.current;
    if (!el) return;
    try {
      stop();
      el.currentTime = cue.start ?? 0;
      el.playbackRate = rate;
      await el.play();
      warn("");
    } catch {
      warn("Playback failed. Try a media format your browser supports.");
    }
  }
  function follow() {
    const el = player.current;
    if (!el || !timed || el.seeking) return;
    if (loop && el.currentTime >= cue.end!) {
      el.currentTime = cue.start!;
      return;
    }
    const active = cueAt(cues, el.currentTime);
    if (active !== -1 && active !== at) go(active, false);
  }
  useEffect(() => {
    if (!loop || !audioFile) return;
    const timer = setInterval(() => {
      if (!player.current?.paused) follow();
    }, 60);
    return () => clearInterval(timer);
  }, [loop, audioFile, at]);
  const word = selected?.matches?.[0];
  const line = cues.map((c) => c.text).join("\n");
  return (
    <section className="panel">
      <div className="row spread">
        <span className="overline">
          {timed ? "Caption" : "Line"} {at + 1} of {cues.length}
        </span>
        <small>
          {line.replace(/\s/g, "").length} characters ·{" "}
          {mark.completed ? "Finished" : "Position saved"}
        </small>
      </div>
      <progress
        max={cues.length}
        value={at + 1}
        aria-label="Reading progress"
      />
      {timed && (
        <>
          <label>
            Play local audio or video
            <input
              type="file"
              accept="audio/*,video/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setAudio(URL.createObjectURL(file));
                warn("");
              }}
            />
          </label>
          <small>
            Reopen the media file after reloading. Only the captions and your
            place are saved.
          </small>
          {audioFile && (
            <>
              <video
                key={audioFile}
                ref={player}
                src={audioFile}
                aria-label="Local media"
                playsInline
                controls
                preload="metadata"
                onTimeUpdate={follow}
                onLoadedMetadata={(e) => {
                  e.currentTarget.playbackRate = rate;
                  e.currentTarget.currentTime = cue.start!;
                }}
                onEnded={() => {
                  if (loop) void play();
                }}
                onError={() =>
                  warn("This media file cannot be played. Try another format.")
                }
              />
              <div className="row">
                <button onClick={play}>Replay line</button>
                <button
                  aria-pressed={loop}
                  onClick={() => {
                    setLoop(!loop);
                    if (!loop) void play();
                  }}
                >
                  Loop line
                </button>
                <button
                  onClick={() => {
                    setAudio("");
                    setLoop(false);
                  }}
                >
                  Close media
                </button>
              </div>
            </>
          )}
          {issue && <small role="alert">{issue}</small>}
          <strong>
            {timecode(cue.start!)} – {timecode(cue.end!)}
          </strong>
        </>
      )}
      <div className="row spread">
        <button disabled={at === 0} onClick={() => go(at - 1)}>
          ‹ Previous
        </button>
        <label>
          Line{" "}
          <input
            className="position"
            type="number"
            min={1}
            max={cues.length}
            key={at}
            aria-label="Jump to line"
            defaultValue={at + 1}
            onBlur={(e) => {
              const n = Number(e.target.value);
              if (Number.isInteger(n) && n >= 1 && n <= cues.length) go(n - 1);
              else e.target.value = String(at + 1);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
        </label>
        <button disabled={at === cues.length - 1} onClick={() => go(at + 1)}>
          Next ›
        </button>
      </div>
      <div className="row">
        <label>
          <input type="checkbox" checked={ruby} onChange={() => show(!ruby)} />{" "}
          Furigana
        </label>
        <button
          aria-pressed={hide}
          onClick={() => {
            cover(!hide);
            edit("");
            answer(undefined);
            pick(undefined);
          }}
        >
          {hide ? "Read line" : "Try dictation"}
        </button>
        <label className="grow">
          Speed
          <select
            value={rate}
            onChange={(e) => {
              const value = Number(e.target.value);
              speed(value);
              if (player.current) player.current.playbackRate = value;
            }}
          >
            {[0.5, 0.75, 0.9, 1, 1.25, 1.5].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </label>
      </div>
      {(!hide || dictation !== undefined) && (
        <div className="readline" lang="ja">
          {pieces.map((piece, i) => {
            const first = piece.matches?.[0];
            if (!first) return <span key={i}>{piece.text}</span>;
            const kana = first.surfaceReading ?? first.kana;
            const different = piece.matches!.some(
              (m) => (m.surfaceReading ?? m.kana) !== kana,
            );
            return (
              <button
                key={i}
                className="lookup"
                aria-pressed={selected === piece}
                onClick={() => pick(piece)}
              >
                {ruby &&
                kana !== piece.text &&
                /\p{Script=Han}/u.test(piece.text) ? (
                  <ruby>
                    {piece.text}
                    <rt>
                      {kana}
                      {different ? "*" : ""}
                    </rt>
                  </ruby>
                ) : (
                  piece.text
                )}
              </button>
            );
          })}
        </div>
      )}
      <div className="row">
        <button
          onClick={() => {
            player.current?.pause();
            speak(cue.text, rate);
          }}
        >
          Hear line
        </button>
        {playing && <button onClick={stop}>Stop</button>}
      </div>
      {error && <small role="alert">{error}</small>}
      {hide ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!guess.trim() || recorder.saving) return;
            const normalize = (v: string) =>
              clean(v).replace(/[\s\p{Punctuation}]/gu, "");
            const correct = normalize(guess) === normalize(cue.text);
            if (shelf.some((b) => b.id === book.id)) {
              if (
                !(await recorder.record(
                  "dictation:" + book.id + ":" + at,
                  guess,
                  correct,
                  "listening",
                ))
              )
                return;
            }
            answer(
              correct
                ? "Matches the transcript"
                : "Compare the spelling above. Other spellings may sound the same.",
            );
          }}
        >
          <label>
            Write what you hear
            <textarea
              rows={2}
              value={guess}
              maxLength={500}
              onChange={(e) => edit(e.target.value)}
              lang="ja"
            />
          </label>
          <small>
            Match the written transcript, including kanji. Punctuation, spacing
            and kana script are ignored.
          </small>
          {dictation === undefined && <TypeKana value={guess} change={edit} />}
          {dictation === undefined ? (
            <div className="row">
              <button
                className="primary"
                disabled={!guess.trim() || recorder.saving}
              >
                Check transcript
              </button>
              <button
                type="button"
                onClick={() => answer("Read along, then try again.")}
              >
                Reveal line
              </button>
            </div>
          ) : (
            <>
              <p role="status">{dictation}</p>
              <button
                type="button"
                onClick={() => {
                  answer(undefined);
                  edit("");
                }}
              >
                Try again
              </button>
            </>
          )}
          {recorder.error && <small role="alert">{recorder.error}</small>}
        </form>
      ) : (
        <>
          <small>
            Tap an underlined word. Readings are automatic suggestions. An
            asterisk marks multiple readings.
          </small>
          {word && (
            <div className="inset stack">
              <div className="row spread">
                <h3>{selected!.text}</h3>
                <button onClick={() => pick(undefined)}>Close lookup</button>
              </div>
              {selected!.matches!.slice(0, 4).map((m, i) => (
                <div key={i} className="stack">
                  <p>
                    <strong lang="ja">
                      {m.spelling} · {m.kana}
                    </strong>
                    {m.form && " · " + m.form}
                  </p>
                  <p>{m.meaning}</p>
                  <div className="row">
                    <Voice text={m.kana} />
                    <AddCard
                      deck="Reading"
                      front={m.spelling}
                      reading={m.kana}
                      back={m.meaning.split(" / ")[0]}
                      note={cue.text.slice(0, 500)}
                    />
                  </div>
                </div>
              ))}
              <ToolLink tool="words" params={{ q: word.spelling }}>
                Dictionary search
              </ToolLink>
            </div>
          )}
          <details>
            <summary>Save this line as a card</summary>
            <div className="stack">
              <label>
                Your translation
                <input
                  maxLength={500}
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                />
              </label>
              <AddCard
                deck="Sentences"
                front={cue.text}
                back={translation.trim()}
                note={book.title}
              />
            </div>
          </details>
          {book.translation && (
            <details>
              <summary>Translation</summary>
              <p className="preserve">{book.translation}</p>
            </details>
          )}
          <details>
            <summary>Read the full text</summary>
            <p className="jp preserve" lang="ja">
              {line}
            </p>
          </details>
        </>
      )}
    </section>
  );
}
