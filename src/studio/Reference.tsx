import { useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useStudy } from "../study";
import { useStored } from "./browser";
import { clean, lastTries, type Card } from "./cards";
import { AddCard, ToolLink, useData, Voice } from "./ui";
import { Practice } from "./Practice";
import { searchWords, type Word } from "./lookup";
import { KanjiFinder, ComponentNotes } from "./KanjiFinder";
import { Ink } from "./Ink";

type Character = {
  glyph: string;
  grade: number | null;
  level: number | null;
  on: string[];
  kun: string[];
  meanings: string[];
  strokes: number;
  rank: number | null;
};
export type { Word } from "./lookup";
function dictionaryCard(entry: Word): Card {
  return {
    id: "lex:" + entry.spelling + "-" + entry.kana,
    deck: "Dictionary",
    front: entry.spelling,
    reading: entry.kana,
    back: entry.meaning.split(" / ")[0],
  };
}
function kanjiCard(entry: Character): Card {
  return {
    id: "character:" + entry.glyph,
    deck: "Kanji",
    front: entry.glyph,
    reading: entry.glyph,
    back: entry.meanings.slice(0, 3).join(", "),
  };
}
export function Credits() {
  return (
    <details className="panel">
      <summary>Dictionary sources and licenses</summary>
      <p>
        Dictionary and kanji data adapted from JMdict / EDICT and KANJIDIC2 ©
        James William Breen and the Electronic Dictionary Research and
        Development Group via kanjiapi.dev and kanji-data. The filtered,
        reformatted data is shared under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        . <a href="https://www.edrdg.org/edrdg/licence.html">EDRDG terms</a> ·{" "}
        <a href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project">
          JMdict
        </a>{" "}
        ·{" "}
        <a href="https://www.edrdg.org/wiki/index.php/KANJIDIC_Project">
          KANJIDIC
        </a>{" "}
        · <a href="/reference/kanji-data.txt">MIT notice</a>
      </p>
      <p>
        Level groups from Jonathan Waller’s JLPT Resources via kanji-data are
        approximate study aids. Stroke paths adapted from{" "}
        <a href="https://kanjivg.tagaini.net/">KanjiVG</a> © Ulrich Apel, via
        @madcat/kanjivg. These paths are shared under{" "}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">
          CC BY-SA 3.0
        </a>
        . <a href="/reference/kanjivg.txt">License</a>
      </p>
    </details>
  );
}
function Compounds({ glyph }: { glyph: string }) {
  const [words, status] = useData<Word[]>("words");
  if (!words) return status;
  const items = words
    .filter(
      (w) => w.spelling.includes(glyph) && w.spelling.length > 1 && w.common,
    )
    .slice(0, 5);
  return (
    <>
      {items.map((w) => (
        <div key={w.spelling + w.kana}>
          <span lang="ja">
            {w.spelling} · {w.kana}
          </span>
          <div className="sub">{w.meaning.split(" / ")[0]}</div>
        </div>
      ))}
      <ToolLink tool="words" params={{ q: glyph }}>
        Find words with {glyph}
      </ToolLink>
    </>
  );
}
export function Characters() {
  const [index, status] = useData<Character[]>("kanji");
  const [diagrams, waiting] = useData<Record<string, string[]>>("diagrams");
  const { q, band } = useLocalSearchParams<{ q?: string; band?: string }>();
  const [query, setQuery] = useState(q ?? "");
  const [grade, setGrade] = useState("");
  const [level, setLevel] = useState(band ?? "");
  const [count, setCount] = useState("");
  const [glyph, setGlyph] = useState("");
  const [only, setOnly] = useState("All");
  const [limit, setLimit] = useState(60);
  const [round, setRound] = useState<Card[]>();
  const { data } = useStudy();
  const latest = useMemo(() => lastTries(data.attempts), [data.attempts]);
  const [myCards] = useStored<Card[]>("cards", []);
  const saved = new Set(
    myCards.filter((card) => card.deck === "Kanji").map((c) => c.front),
  );
  const [notes, saveNotes, error] = useStored<Record<string, string>>(
    "mnemonics",
    {},
  );
  if (!index) return status;
  const needle = clean(query).replaceAll(".", "");
  const list = index.filter((c) => {
    if (
      (grade && String(c.grade) !== grade) ||
      (level && String(c.level) !== level) ||
      (count && c.strokes !== +count)
    )
      return false;
    const tried = latest.get(kanjiCard(c).id);
    if (
      (only === "Saved" && !saved.has(c.glyph)) ||
      (only === "Unseen" && tried) ||
      (only === "Missed" && tried?.correct !== false)
    )
      return false;
    return (
      !needle ||
      clean([c.glyph, ...c.on, ...c.kun, ...c.meanings].join(" "))
        .replaceAll(".", "")
        .includes(needle)
    );
  });
  const active = list.find((c) => c.glyph === glyph) ?? list[0];
  const completed = list.filter(
    (c) => latest.get(kanjiCard(c).id)?.correct,
  ).length;
  const position = active ? list.indexOf(active) : -1;
  if (round)
    return (
      <Practice
        pool={round}
        initialMode="Choose"
        onClose={() => setRound(undefined)}
      />
    );
  return (
    <div className="stack">
      <div className="panel">
        <div className="row">
          <label className="grow">
            Find kanji
            <input
              type="search"
              placeholder="水, みず, water"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setGlyph("");
              }}
            />
          </label>
          <label>
            JLPT band
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="">All</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  N{n}
                </option>
              ))}
            </select>
          </label>
          <label>
            School grade
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="">All</option>
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n === 8 ? "Secondary" : n}
                </option>
              ))}
            </select>
          </label>
          <label>
            Strokes
            <select value={count} onChange={(e) => setCount(e.target.value)}>
              <option value="">Any</option>
              {[...new Set(index.map((c) => c.strokes))]
                .sort((a, b) => a - b)
                .map((n) => (
                  <option key={n}>{n}</option>
                ))}
            </select>
          </label>
          <label>
            Progress
            <select value={only} onChange={(e) => setOnly(e.target.value)}>
              {["All", "Saved", "Missed", "Unseen"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
        {diagrams && (
          <KanjiFinder
            index={index}
            diagrams={diagrams}
            choose={(g) => {
              setQuery(g);
              setGrade("");
              setLevel("");
              setCount("");
              setOnly("All");
              setGlyph(g);
              setLimit(60);
              requestAnimationFrame(() =>
                document
                  .getElementById("current-kanji")
                  ?.scrollIntoView({ block: "start" }),
              );
            }}
          />
        )}
        <div className="row spread">
          <span>
            {list.length.toLocaleString()} characters · {completed} latest
            answers correct
          </span>
          <button
            className="primary"
            disabled={!list.length}
            onClick={() => setRound(list.map(kanjiCard))}
          >
            Quiz these kanji
          </button>
        </div>
        <small>
          JLPT bands are approximate. Filter by grade for a step-by-step
          sequence.
        </small>
      </div>
      {active ? (
        <section className="split" id="current-kanji">
          <div className="panel">
            <div className="row spread">
              <div>
                <h2 lang="ja" style={{ fontSize: 40 }}>
                  {active.glyph}
                </h2>
                <strong>{active.meanings.join(", ")}</strong>
              </div>
              <span className="tag">
                {active.strokes} strokes{" "}
                {active.level ? "· N" + active.level : ""}
              </span>
            </div>
            <div className="row spread">
              <button
                disabled={position < 1}
                onClick={() => setGlyph(list[position - 1].glyph)}
              >
                Previous
              </button>
              <small>
                {position + 1} / {list.length}
              </small>
              <button
                disabled={position >= list.length - 1}
                onClick={() => setGlyph(list[position + 1].glyph)}
              >
                Next kanji
              </button>
            </div>
            {diagrams ? (
              <Ink key={active.glyph} paths={diagrams[active.glyph] ?? []} />
            ) : (
              waiting
            )}
          </div>
          <div className="stack">
            <div className="panel">
              <h2>Readings</h2>
              <ComponentNotes glyph={active.glyph} />
              <p>
                On’yomi　<span lang="ja">{active.on.join("、") || "—"}</span>
              </p>
              <p>
                Kun’yomi　<span lang="ja">{active.kun.join("、") || "—"}</span>
              </p>
              <small>
                Dots mark kana endings. A hyphen marks a bound reading.
                {active.rank
                  ? " Newspaper frequency rank " + active.rank + "."
                  : ""}
              </small>
              <label>
                My memory cue
                <textarea
                  key={active.glyph}
                  rows={2}
                  maxLength={400}
                  defaultValue={notes[active.glyph] ?? ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    saveNotes((old) => ({ ...old, [active.glyph]: value }));
                  }}
                />
              </label>
              {error && <p role="alert">{error}</p>}
              <div className="row">
                <AddCard
                  front={active.glyph}
                  back={active.meanings.join(", ")}
                  deck="Kanji"
                  note={[...active.on, ...active.kun].join("、")}
                />
                <ToolLink tool="decks" params={{ deck: "Kanji" }}>
                  My kanji
                </ToolLink>
              </div>
            </div>
            <div className="panel">
              <h2>In words</h2>
              <Compounds glyph={active.glyph} />
            </div>
          </div>
        </section>
      ) : (
        <p>There are no matches for these filters.</p>
      )}
      {!!list.length && (
        <div className="panel">
          <h2>Character map</h2>
          <small>
            Green means correct on the last try. Orange marks a missed
            character.
          </small>
          <div className="glyphs">
            {list.slice(0, limit).map((c) => {
              const last = latest.get(kanjiCard(c).id);
              return (
                <button
                  key={c.glyph}
                  lang="ja"
                  aria-pressed={active === c}
                  className={last ? (last.correct ? "known" : "again") : ""}
                  onClick={() => {
                    setGlyph(c.glyph);
                    document
                      .querySelector(".nl .split")
                      ?.scrollIntoView({ block: "start" });
                  }}
                >
                  {c.glyph}
                </button>
              );
            })}
          </div>
          {limit < list.length && (
            <button onClick={() => setLimit(limit + 60)}>Show more</button>
          )}
        </div>
      )}
      <Credits />
    </div>
  );
}

export function Words() {
  const [words, status] = useData<Word[]>("words");
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(q ?? "");
  const [limit, setLimit] = useState(16);
  const [only, setOnly] = useState(false);
  const [round, setRound] = useState<Card[]>();
  const list = useMemo(
    () => (words ? searchWords(words, query, only) : []),
    [words, query, only],
  );
  if (!words) return status;
  if (round)
    return (
      <Practice
        pool={round}
        initialMode="Choose"
        onClose={() => setRound(undefined)}
      />
    );
  return (
    <div className="stack">
      <div className="panel">
        <label>
          Search Japanese, kana or English
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(16);
            }}
            placeholder="学校, がっこう, school"
          />
        </label>
        <div className="row spread">
          <label>
            <input
              type="checkbox"
              checked={only}
              onChange={(e) => setOnly(e.target.checked)}
            />{" "}
            Higher-priority words
          </label>
          <span>{list.length.toLocaleString()} readings</span>
        </div>
        <div className="row">
          <button
            disabled={!list.length}
            className="primary"
            onClick={() => setRound(list.slice(0, 100).map(dictionaryCard))}
          >
            Practice first {Math.min(100, list.length)} results
          </button>
          <ToolLink tool="decks">My decks</ToolLink>
        </div>
        <small>
          One spelling can have several senses. Open a result to choose the
          meaning to study.
        </small>
      </div>
      {list.slice(0, limit).map((w) => (
        <details className="panel" key={w.spelling + "-" + w.kana}>
          <summary>
            <span className="jp" lang="ja">
              {w.spelling}
            </span>
            　{w.kana} · {w.meaning.split(" / ")[0]}
          </summary>
          <Voice text={w.kana} />
          {w.meaning.split(" / ").map((meaning) => (
            <div className="row spread" key={meaning}>
              <span className="grow">{meaning}</span>
              <AddCard front={w.spelling} reading={w.kana} back={meaning} />
            </div>
          ))}
          <div className="row">
            {[
              ...new Set(
                [...w.spelling].filter((c) => /\p{Script=Han}/u.test(c)),
              ),
            ].map((c) => (
              <ToolLink key={c} tool="kanji" params={{ q: c }}>
                Study {c}
              </ToolLink>
            ))}
          </div>
        </details>
      ))}
      {list.length > limit && (
        <button onClick={() => setLimit(limit + 16)}>Show more words</button>
      )}
      <Credits />
    </div>
  );
}
