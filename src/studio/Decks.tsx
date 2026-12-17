import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useStudy } from "../study";
import { kana } from "../learning";
import { glossaryKey } from "../glossary";
import { glossaryEntries } from "../glossaryEntries";
import { reviewQueue } from "../review";
import { useReviewQueue } from "../useReviewQueue";
import { addCards, parseRows, cardRows, lastTries, type Card } from "./cards";
import { useStored, download, uniqueId } from "./browser";
import { Practice } from "./Practice";
import { Voice, ToolLink } from "./ui";

const all = "All cards";
const saved = "Saved glossary";
const starter = "Lesson words";
const scripts = ["Hiragana", "Katakana"];
const glossaryCards = glossaryEntries.map((e) => ({
  id: "saved-word-recall:" + glossaryKey(e),
  front: e.spelling,
  reading: e.kana,
  back: e.meaning,
  deck: starter,
}));
const kanaCards = kana.map((item) => ({
  id: "script-card:" + item.id,
  front: item.glyph,
  reading: item.glyph,
  back: item.reading,
  deck: item.script === "hiragana" ? scripts[0] : scripts[1],
}));
const defaultDeck = "My words";

export function Decks() {
  const { data } = useStudy();
  const { now } = useReviewQueue(data);
  const [custom, save, error] = useStored<Card[]>("cards", []);
  const { deck } = useLocalSearchParams<{ deck?: string }>();
  const [selected, setSelected] = useState(deck || defaultDeck);
  const [query, setQuery] = useState("");
  const [round, setRound] = useState<Card[]>();
  const [edit, setEdit] = useState<Card>();
  const [limit, setLimit] = useState(20);
  const [raw, setRaw] = useState("");
  const [notice, setNotice] = useState("");
  const [message, setMessage] = useState("");
  const [deckName, setDeckName] = useState(defaultDeck);
  const [confirm, setConfirm] = useState("");
  const decks = [
    ...new Set([
      defaultDeck,
      ...(deck ? [deck] : []),
      ...custom.map((c) => c.deck),
      all,
      saved,
      starter,
      ...scripts,
    ]),
  ];
  const savedCards = glossaryCards.filter((c) =>
    data.savedWords.includes(c.id.slice("saved-word-recall:".length)),
  );
  const sources: Card[] =
    selected === all
      ? [...custom, ...savedCards]
      : selected === saved
        ? savedCards
        : selected === starter
          ? glossaryCards
          : scripts.includes(selected)
            ? kanaCards.filter((c) => c.deck === selected)
            : custom.filter((c) => c.deck === selected);
  const filtered = sources.filter((c) =>
    [c.front, c.back, c.reading, c.note]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  const byId = new Map(filtered.map((c) => [c.id, c]));
  const scheduled = reviewQueue(
    { ...data, seen: [...byId.keys()] },
    [...byId.keys()],
    now,
  );
  const due = scheduled
    .filter((c) => c.dueAt <= now)
    .map((c) => byId.get(c.id)!);
  const latest = lastTries(data.attempts);
  const missed = filtered.filter((c) => latest.get(c.id)?.correct === false);
  if (round)
    return (
      <Practice
        pool={round}
        initialMode={scripts.includes(selected) ? "Choose" : "Recall"}
        onClose={() => setRound(undefined)}
      />
    );
  function switchDeck(name: string) {
    setSelected(name);
    setQuery("");
    setLimit(20);
    setConfirm("");
  }
  function add(input: Omit<Card, "id">[], name: string) {
    if (!name || [all, saved, starter, ...scripts].includes(name)) {
      setMessage("Choose a different deck name.");
      return false;
    }
    let count = 0;
    const success = save((old) => {
      const next = addCards(old, input, uniqueId);
      count = next.length - old.length;
      return next;
    });
    if (success) {
      switchDeck(name);
      setMessage("");
      setNotice(
        count + " added · " + (input.length - count) + " duplicates skipped.",
      );
    }
    return success;
  }
  const editCard = edit ?? {
    id: "",
    front: "",
    reading: "",
    back: "",
    note: "",
    deck: deckName,
  };
  return (
    <div className="stack">
      <div className="panel">
        <div className="grid">
          <label>
            Deck
            <select
              value={selected}
              onChange={(e) => switchDeck(e.target.value)}
            >
              {decks.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Filter cards
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Japanese, meaning or note"
            />
          </label>
        </div>
        <div className="row">
          <span className="tag">{filtered.length} cards</span>
          <span className="tag">{due.length} new or due</span>
          <span className="tag">{missed.length} to retry</span>
        </div>
        <div className="row">
          <button
            className="primary"
            disabled={!filtered.length}
            onClick={() => setRound(filtered)}
          >
            Practice deck
          </button>
          <ToolLink tool="workshop">Build a lesson</ToolLink>
          {!!due.length && (
            <button onClick={() => setRound(due.slice(0, 20))}>
              Review now ({Math.min(20, due.length)})
            </button>
          )}
          {!!missed.length && (
            <button onClick={() => setRound(missed)}>Retry mistakes</button>
          )}
          {!!filtered.length && (
            <button
              onClick={() =>
                download(
                  cardRows(filtered),
                  "nihongo-cards.tsv",
                  "text/tab-separated-values",
                )
              }
            >
              Export TSV
            </button>
          )}
        </div>
        {!filtered.length && (
          <p className="sub">
            {query
              ? "No matching cards."
              : "Add a card below, save words from the dictionary or choose a built-in deck above."}
          </p>
        )}
        {!due.length && scheduled.length > 0 && (
          <p>Next review {new Date(scheduled[0].dueAt).toLocaleString()}</p>
        )}
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <details
        className="panel"
        key={editCard.id}
        open={!!edit || !sources.length || undefined}
      >
        <summary>{edit ? "Edit card" : "Create a card"}</summary>
        <form
          key={editCard.id}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fields = new FormData(form);
            const get = (key: string) => String(fields.get(key) ?? "").trim();
            const card = {
              front: get("front"),
              reading: get("reading"),
              back: get("back"),
              note: get("note"),
              deck: get("deck"),
            };
            if (
              !card.front ||
              !card.back ||
              !card.deck ||
              [all, saved, starter, ...scripts].includes(card.deck)
            ) {
              setMessage("Enter a word, a meaning and your own deck name.");
              return;
            }
            if (edit) {
              if (
                save((old) =>
                  old.map((c) =>
                    c.id === edit.id ? { ...card, id: c.id } : c,
                  ),
                )
              ) {
                setEdit(undefined);
                switchDeck(card.deck);
                setNotice("Card updated.");
                setMessage("");
              }
            } else if (add([card], card.deck)) {
              setDeckName(card.deck);
              form.reset();
            }
          }}
        >
          <div className="grid">
            <label>
              Japanese
              <input
                name="front"
                required
                maxLength={500}
                defaultValue={editCard.front}
              />
            </label>
            <label>
              Reading (optional)
              <input
                name="reading"
                maxLength={500}
                defaultValue={editCard.reading}
              />
            </label>
            <label>
              Meaning
              <input
                name="back"
                required
                maxLength={500}
                defaultValue={editCard.back}
              />
            </label>
            <label>
              Deck name
              <input
                name="deck"
                required
                list="deckNames"
                maxLength={60}
                defaultValue={editCard.deck}
              />
            </label>
          </div>
          <datalist id="deckNames">
            {[...new Set(custom.map((c) => c.deck))].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </datalist>
          <label>
            Example or memory cue
            <input name="note" maxLength={500} defaultValue={editCard.note} />
          </label>
          <div className="row">
            <button className="primary">
              {edit ? "Save changes" : "Add card"}
            </button>
            {edit && (
              <button type="button" onClick={() => setEdit(undefined)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </details>
      <details className="panel">
        <summary>Import a deck</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            try {
              const name = deckName.trim();
              if (add(parseRows(raw, name), name)) setRaw("");
            } catch (err) {
              setMessage((err as Error).message);
            }
          }}
        >
          <label>
            Import into
            <input
              required
              maxLength={60}
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
            />
          </label>
          <p className="sub">
            One card per line. Separate Japanese, reading, meaning and optional
            notes with tabs. Two columns work for Japanese and meaning.
          </p>
          <input
            aria-label="Choose a tab-separated file"
            type="file"
            accept=".tsv,.txt"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 2_000_000) {
                setMessage("Use a file under 2 MB.");
                return;
              }
              try {
                setRaw(await file.text());
              } catch {
                setMessage("Couldn’t open this file.");
              }
            }}
          />
          <textarea
            aria-label="Tab-separated cards"
            rows={5}
            placeholder={"猫\tねこ\tcat"}
            required
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
          />
          <button className="primary">Import cards</button>
        </form>
      </details>
      {message && <p role="alert">{message}</p>}
      <div className="row">
        <ToolLink tool="words">Find words</ToolLink>
        <ToolLink tool="kanji">Browse kanji</ToolLink>
      </div>
      {filtered.slice(0, limit).map((c) => (
        <article className="panel" key={c.id}>
          <div className="row spread">
            <span lang="ja" className="jp">
              {c.front}
            </span>
            <small>{c.deck}</small>
          </div>
          <p>
            {c.reading !== c.front ? c.reading + " · " : ""}
            {c.back}
          </p>
          {c.note && <p className="sub">{c.note}</p>}
          <div className="row">
            <Voice text={c.reading || c.front} />
            {c.id.startsWith("custom:") && (
              <>
                <button
                  onClick={() => {
                    setEdit(c);
                    setMessage("");
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLInputElement>('input[name="front"]')
                        ?.focus(),
                    );
                  }}
                >
                  Edit
                </button>
                {confirm === c.id ? (
                  <>
                    <button
                      onClick={() => {
                        if (save((old) => old.filter((v) => v.id !== c.id))) {
                          setConfirm("");
                          if (edit?.id === c.id) setEdit(undefined);
                          setNotice("Card removed.");
                          if (sources.length === 1) switchDeck(defaultDeck);
                        }
                      }}
                    >
                      Confirm removal
                    </button>
                    <button onClick={() => setConfirm("")}>Keep</button>
                  </>
                ) : (
                  <button onClick={() => setConfirm(c.id)}>Remove</button>
                )}
              </>
            )}
          </div>
        </article>
      ))}
      {filtered.length > limit && (
        <button onClick={() => setLimit(limit + 20)}>Show more cards</button>
      )}
    </div>
  );
}
