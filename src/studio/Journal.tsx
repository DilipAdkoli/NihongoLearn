import { useState } from "react";
import { useStored, download, uniqueId } from "./browser";
import { writingStats, prompts, type Entry } from "./composition";
import { ToolLink, Voice, AddCard } from "./ui";
import { TypeKana } from "./TypeKana";
import { toHiragana, toKatakana, toRomaji } from "wanakana";
const blank: Entry = {
  id: "",
  title: "",
  body: "",
  notes: "",
  date: 0,
  prompt: prompts[0][0],
};
export function Journal() {
  const [entries, save, error] = useStored<Entry[]>("entries", []);
  const [draft, update, draftError] = useStored<Entry>("draft", blank);
  const [query, search] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  const [layout, grid] = useState(false);
  const [input, convert] = useState("");
  const prompt = prompts.find(([name]) => name === draft.prompt) ?? prompts[0];
  const stats = writingStats(draft.body);
  const filtered = entries.filter((e) =>
    [e.title, e.body, e.notes, e.prompt]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  function patch(change: Partial<Entry>) {
    setNotice("");
    setConfirm("");
    update({ ...draft, ...change });
  }
  function file(entry: Entry) {
    return [
      entry.title,
      new Date(entry.date).toLocaleDateString(),
      entry.prompt,
      entry.body,
      entry.notes,
    ].join("\n");
  }
  function commit() {
    if (!draft.body.trim()) return;
    const entry = {
      ...draft,
      id: draft.id || uniqueId(),
      date: Date.now(),
      title: draft.title.trim() || draft.body.trim().slice(0, 32),
    };
    if (save((old) => [entry, ...old.filter((e) => e.id !== entry.id)])) {
      update(blank);
      setNotice("Saved to your journal.");
      setConfirm("");
    }
  }
  const dirty = !!(draft.body || draft.title || draft.notes || draft.id);
  return (
    <div className="stack">
      <section className="panel">
        <div className="row spread">
          <h2>{draft.id ? "Edit entry" : "New entry"}</h2>
          <span className="tag">Local journal · {entries.length}</span>
        </div>
        <label>
          Writing prompt
          <select
            value={draft.prompt}
            onChange={(e) => patch({ prompt: e.target.value })}
          >
            {prompts.map(([title]) => (
              <option key={title}>{title}</option>
            ))}
          </select>
        </label>
        <p>{prompt[1]}</p>
        {prompt[2] && (
          <details key={prompt[0]}>
            <summary>Show a sample</summary>
            <p className="jp" lang="ja">
              {prompt[2]}
            </p>
            <Voice text={prompt[2]} />
          </details>
        )}
        <label>
          Title
          <input
            value={draft.title}
            maxLength={100}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </label>
        <label>
          Write in Japanese
          <textarea
            lang="ja"
            rows={5}
            maxLength={6000}
            placeholder="今日は…"
            value={draft.body}
            onChange={(e) => patch({ body: e.target.value })}
          />
        </label>
        <div className="row spread">
          <small>
            {stats.chars} characters · {stats.kana} kana · {stats.kanji} kanji
          </small>
          <small>
            {draftError ? "Draft unavailable" : "Draft saved as you type"}
          </small>
        </div>
        <TypeKana
          value={draft.body}
          change={(body) => patch({ body: body.slice(0, 6000) })}
        />
        {!!draft.body && (
          <>
            <div className="row">
              <Voice text={draft.body} />
              <button aria-pressed={layout} onClick={() => grid(!layout)}>
                Manuscript grid
              </button>
            </div>
            {layout && (
              <div className="manuscript" lang="ja">
                {Array.from(draft.body).map((c, i) =>
                  c === "\n" ? <br key={i} /> : <span key={i}>{c}</span>,
                )}
              </div>
            )}
            <div className="inset stack">
              <h3>Self-check</h3>
              {stats.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
              <small>
                These quick checks cover punctuation, script and a few common
                patterns. Read your sentences aloud to check meaning and
                register.
              </small>
              {!!stats.unique.length && (
                <div className="row">
                  {stats.unique.slice(0, 20).map((c) => (
                    <ToolLink key={c} tool="kanji" params={{ q: c }}>
                      {c}
                    </ToolLink>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
        <label>
          Translation or revision notes
          <textarea
            rows={2}
            maxLength={2000}
            value={draft.notes}
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </label>
        <div className="row">
          <button
            className="primary"
            disabled={!draft.body.trim()}
            onClick={commit}
          >
            {draft.id ? "Update entry" : "Save entry"}
          </button>
          {dirty && (
            <button
              onClick={() => {
                if (confirm === "draft") {
                  update(blank);
                  setConfirm("");
                } else setConfirm("draft");
              }}
            >
              {confirm === "draft" ? "Confirm discard" : "Discard draft"}
            </button>
          )}
          {draft.body.trim() &&
            draft.notes.trim() &&
            draft.body.length <= 500 &&
            draft.notes.length <= 500 && (
              <AddCard
                front={draft.body.trim()}
                back={draft.notes.trim()}
                deck="Journal"
              />
            )}
        </div>
        {(error || draftError) && <p role="alert">{error || draftError}</p>}
        {notice && <p role="status">{notice}</p>}
      </section>
      <details className="panel">
        <summary>Kana keyboard helper</summary>
        <div className="stack">
          <p>
            Type romaji, such as <b>kyou</b> or <b>gakkou</b>. Lowercase
            converts to hiragana and capitals to katakana. Type <b>ha</b> for
            the written topic particle は.
          </p>
          <label>
            Convert text
            <input
              maxLength={120}
              value={input}
              onChange={(e) => convert(e.target.value)}
            />
          </label>
          {input &&
            [
              ["Hiragana", toHiragana(input)],
              ["Katakana", toKatakana(input)],
              ["Romaji", toRomaji(input)],
            ].map(([title, v]) => (
              <div className="row spread" key={title}>
                <p>
                  {title} · {v}
                </p>
                <button
                  disabled={draft.body.length + v.length > 6000}
                  onClick={() => {
                    patch({ body: draft.body + v });
                    convert("");
                  }}
                >
                  Insert {title.toLowerCase()}
                </button>
              </div>
            ))}
        </div>
      </details>
      {entries.length > 0 && (
        <section className="panel">
          <div className="row spread">
            <h2>My writing</h2>
            <button
              onClick={() =>
                download(entries.map(file).join("\n\n"), "journal.txt")
              }
            >
              Download journal
            </button>
          </div>
          <label>
            Find entries
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {dirty && (
            <small>Save or discard the draft to edit a different entry.</small>
          )}
          {!filtered.length && <p>No entries match.</p>}
          {filtered.map((e) => (
            <details key={e.id}>
              <summary>
                {e.title} · {new Date(e.date).toLocaleDateString()}
              </summary>
              <div className="stack">
                <p className="jp preserve" lang="ja">
                  {e.body}
                </p>
                <p className="preserve">{e.notes}</p>
                <div className="row">
                  <button
                    disabled={dirty}
                    onClick={() => {
                      update(e);
                      setNotice("Editing your saved entry.");
                      document.querySelector(".nl h1")?.scrollIntoView();
                    }}
                  >
                    Edit entry
                  </button>
                  <button
                    onClick={() => download(file(e), "journal-entry.txt")}
                  >
                    Download entry
                  </button>
                  <button
                    disabled={draft.id === e.id}
                    onClick={() => {
                      if (confirm === e.id) {
                        save((old) => old.filter((v) => v.id !== e.id));
                        setConfirm("");
                      } else setConfirm(e.id);
                    }}
                  >
                    {confirm === e.id ? "Confirm deletion" : "Delete entry"}
                  </button>
                  {confirm === e.id && (
                    <button onClick={() => setConfirm("")}>Cancel</button>
                  )}
                </div>
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  );
}
