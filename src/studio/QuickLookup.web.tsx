import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useStudy } from "../study";
import { japaneseTextSizes } from "../japaneseTextSize";
import { glossaryEntries } from "../glossaryEntries";
import { AddCard, Voice, useData } from "./ui";
import { type Lexeme, annotate, wordIndex } from "./immersion";
import { Credits } from "./Reference";
import { formMatches, queryText, searchWords, type Word } from "./lookup";
import { reading } from "../reading";

function selected() {
  const active = document.activeElement;
  if (
    active instanceof HTMLTextAreaElement ||
    (active instanceof HTMLInputElement &&
      ["search", "text"].includes(active.type))
  ) {
    return active.value
      .slice(active.selectionStart ?? 0, active.selectionEnd ?? 0)
      .slice(0, 120);
  }
  return window.getSelection()?.toString().slice(0, 120) ?? "";
}
function Definition({ word }: { word: Lexeme }) {
  const example = reading.find((r) =>
    r.passage.lookupWords.includes(word.spelling),
  );
  const meanings = word.meaning.split(" / ");
  return (
    <section className="inset stack">
      {word.form && (
        <strong>
          {word.surfaceReading} · {word.form}
        </strong>
      )}
      <div>
        <span lang="ja" className="bigjp">
          {word.spelling}
        </span>{" "}
        {word.kana !== word.spelling && (
          <span lang="ja" className="jp">
            {word.kana}
          </span>
        )}
      </div>
      <Voice text={word.surfaceReading || word.kana} />
      {meanings.map((meaning, i) => (
        <div key={i} className="row spread">
          <span className="grow">{meaning}</span>
          <AddCard front={word.spelling} reading={word.kana} back={meaning} />
        </div>
      ))}
      {example && (
        <details>
          <summary>See it in a passage</summary>
          <p lang="ja" className="jp">
            {example.passage.standardJapanese}
          </p>
          <p>{example.passage.english}</p>
        </details>
      )}
    </section>
  );
}
function Results({ initial }: { initial: string }) {
  const [query, set] = useState(initial);
  const [limit, more] = useState(4);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, []);
  const term = useDeferredValue(queryText(query));
  const [words, status] = useData<Word[]>("words");
  const hits = useMemo(
    () =>
      term && words ? [...formMatches(term), ...searchWords(words, term)] : [],
    [term, words],
  );
  const pieces = useMemo(
    () =>
      words && term.length > 1 && !hits.length && /[一-龯ぁ-ヿ]/.test(term)
        ? annotate(term, wordIndex(glossaryEntries, words)).filter(
            (p) => p.matches?.length && p.text !== term,
          )
        : [],
    [term, hits, words],
  );
  function update(q: string) {
    set(q);
    more(4);
  }
  return (
    <>
      <label>
        Japanese, romaji or English
        <input
          maxLength={120}
          ref={input}
          placeholder="学校, gakkou, school"
          type="search"
          value={query}
          onChange={(e) => update(e.target.value)}
        />
      </label>
      {!term ? (
        <>
          <p>Highlight a word before opening the dictionary or try a search.</p>
          <div className="row">
            {["学校", "飲んだ", "電車", "taberu"].map((q) => (
              <button key={q} onClick={() => update(q)}>
                {q}
              </button>
            ))}
          </div>
        </>
      ) : !words ? (
        status
      ) : hits.length ? (
        <>
          <small role="status">
            {hits.length} {hits.length === 1 ? "result" : "results"}
          </small>
          {hits.slice(0, limit).map((word, i) => (
            <Definition key={term + i} word={word} />
          ))}
          {hits.length > limit && (
            <button onClick={() => more(limit + 6)}>More matches</button>
          )}
        </>
      ) : pieces.length ? (
        <>
          <p>Choose a word from your selection.</p>
          <div className="row">
            {[...new Set(pieces.map((p) => p.text))].map((t) => (
              <button lang="ja" key={t} onClick={() => update(t)}>
                {t}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p role="status">
          No match in the study dictionary. Try a shorter word or its dictionary
          form.
        </p>
      )}
      <Credits />
    </>
  );
}
export function QuickLookup() {
  const { data } = useStudy();
  const modal = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const pointer = useRef("");
  const serial = useRef(0);
  const [initial, show] = useState<{ query: string; id: number }>();
  function open(value: string) {
    if (!modal.current || modal.current.open) return;
    show({ query: queryText(value), id: ++serial.current });
    modal.current.showModal();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.key !== "/" ||
        (e.target instanceof HTMLElement &&
          e.target.closest('input,textarea,select,[contenteditable="true"]')) ||
        modal.current?.open
      )
        return;
      e.preventDefault();
      open(selected());
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <>
      <button
        ref={opener}
        className="nl-find"
        aria-label="Quick dictionary"
        aria-haspopup="dialog"
        aria-keyshortcuts="/"
        title="Quick dictionary (/)"
        onPointerDown={() => {
          pointer.current = selected();
        }}
        onClick={(e) => {
          open(e.detail ? pointer.current : selected());
          pointer.current = "";
        }}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="7" />
          <path d="m16 16 5 5" />
        </svg>
        <span>Dictionary</span>
      </button>
      <dialog
        ref={modal}
        aria-labelledby="lookup-heading"
        className="nl quick-lookup"
        data-dark={data.darkMode}
        style={
          {
            "--jp": japaneseTextSizes[data.japaneseTextSize].scale,
          } as CSSProperties
        }
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
        onClose={(event) => {
          // A native close event can arrive after the next shortcut has reopened this dialog.
          if (event.currentTarget.open) return;
          show(undefined);
          opener.current?.focus({ preventScroll: true });
        }}
      >
        <div className="stack">
          <div className="row spread lookup-title">
            <h2 id="lookup-heading">Quick dictionary</h2>
            <button onClick={() => modal.current?.close()}>Close</button>
          </div>
          {initial !== undefined && (
            <Results key={initial.id} initial={initial.query} />
          )}
        </div>
      </dialog>
    </>
  );
}
