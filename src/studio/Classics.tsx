import { useState } from "react";
import { useStored } from "./browser";

const books = [
  {
    title: "こころ · Natsume Sōseki",
    count: 110,
    page: "kokoro-by-soseki-natsume",
    text: "000148/files/773_14560",
    path: "kokoro_natsume_um_librivox/kokoro_",
    tail: "_natsume",
    task: "Listen for how the narrator addresses Sensei. What does the choice of name tell you about their relationship?",
  },
  {
    title: "雁 · Mori Ōgai",
    count: 24,
    page: "gan-by-ogai-mori",
    text: "000129/files/45224_19919",
    path: "gan_1311_librivox/gan_",
    tail: "_mori",
    task: "Track the people mentioned. Which events did the narrator witness personally?",
  },
  {
    title: "硝子戸の中 · Natsume Sōseki",
    count: 39,
    page: "garasudono-uchi-by-natsume-soseki",
    text: "000148/files/760_14940",
    path: "garasudonouchi_1208_librivox/garasudonouchi_",
    tail: "_natsume",
    task: "Pick out a detail of the surroundings and a memory it brings to mind.",
  },
];
export function Classics() {
  const [bookmark, save, error] = useStored("guideBook", {
    book: 0,
    chapter: 1,
  });
  const [selected, select] = useState(
    books[bookmark?.book] ? bookmark.book : 0,
  );
  const book = books[selected];
  const [chapter, move] = useState(
    Number.isInteger(bookmark?.chapter) &&
      bookmark.chapter > 0 &&
      bookmark.chapter <= book.count
      ? bookmark.chapter
      : 1,
  );
  const [failed, fail] = useState(false);
  const src =
    "https://archive.org/download/" +
    book.path +
    String(chapter).padStart(book.count > 99 ? 3 : 2, "0") +
    book.tail +
    "_64kb.mp3";
  function jump(n: number, b = selected) {
    fail(false);
    select(b);
    move(n);
    save({ book: b, chapter: n });
  }
  return (
    <div className="stack">
      <small>
        Advanced listening · 173 chapters read by ekzemplaro for LibriVox. Audio
        streams from Internet Archive when you press play. The original books
        use literary Japanese.
      </small>
      <label>
        Audiobook
        <select
          value={selected}
          onChange={(e) => jump(1, Number(e.target.value))}
        >
          {books.map((v, i) => (
            <option key={v.title} value={i}>
              {v.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Chapter
        <select value={chapter} onChange={(e) => jump(Number(e.target.value))}>
          {Array.from({ length: book.count }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1} / {book.count}
            </option>
          ))}
        </select>
      </label>
      <audio
        key={src}
        lang="ja"
        aria-label={book.title + " · " + chapter}
        controls
        preload="none"
        src={src}
        style={{ width: "100%" }}
        onError={() => fail(true)}
      />
      {failed && (
        <p role="alert">
          The stream is unavailable. Check your connection or try the LibriVox
          page below.
        </p>
      )}
      <div className="row">
        <button disabled={chapter === 1} onClick={() => jump(chapter - 1)}>
          Previous chapter
        </button>
        <button
          disabled={chapter === book.count}
          onClick={() => jump(chapter + 1)}
        >
          Next chapter
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <p>
        {book.task} Replay a short section, speak along, then check the original
        text.
      </p>
      <div className="row">
        <a
          href={"https://www.aozora.gr.jp/cards/" + book.text + ".html"}
          target="_blank"
          rel="noreferrer"
        >
          Read at Aozora Bunko
        </a>
        <a
          href={"https://librivox.org/" + book.page + "/"}
          target="_blank"
          rel="noreferrer"
        >
          LibriVox recording
        </a>
      </div>
    </div>
  );
}
