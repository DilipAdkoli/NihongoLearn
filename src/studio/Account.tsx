import { useState } from "react";
import { useStudy } from "../study";
import { studioPrefix } from "./browser";
import { ToolLink } from "./ui";
import {
  exportAll,
  readAll,
  readLocal,
  writeLocal,
  mergeTools,
} from "./portable";
import { combine } from "./combine";
import {
  newCode,
  openRecord,
  saveRecord,
  removeRecord,
  type Snapshot,
} from "./vault";

export function Code({ value, kind }: { value: string; kind: string }) {
  const [notice, say] = useState("");
  return (
    <div className="stack">
      <label>
        {kind} code
        <input
          readOnly
          value={value}
          onFocus={(e) => e.target.select()}
          spellCheck={false}
        />
      </label>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            say("Copied.");
          } catch {
            say("Select the code above and copy it manually.");
          }
        }}
      >
        Copy {kind.toLowerCase()} code
      </button>
      {notice && <small role="status">{notice}</small>}
    </div>
  );
}

let tabCode = "";
export function Account() {
  const { data, mergeProgress } = useStudy();
  const [code, update] = useState(tabCode);
  const [active, connect] = useState<Snapshot>();
  const [busy, work] = useState(false),
    [feedback, say] = useState(""),
    [issue, warn] = useState("");
  const [creating, create] = useState(false),
    [confirm, ask] = useState(false),
    [reveal, show] = useState(false);
  const [saved, tick] = useState(false);
  const remote = active ? readAll(active.content) : null;
  const local = () => readLocal(localStorage, studioPrefix);
  function reset() {
    tabCode = "";
    update("");
    connect(undefined);
    create(false);
    tick(false);
    ask(false);
    show(false);
    say("");
    warn("");
  }
  async function run(action: "create" | "open" | "merge" | "delete") {
    if (busy) return;
    work(true);
    warn("");
    say("");
    try {
      const key = code.trim();
      if (action === "delete" && active) {
        await removeRecord("account", key, active.version);
        reset();
        say("Cloud account removed. Local work is still here.");
        return;
      }
      if (action === "create") {
        const content = exportAll(data, local(), new Date());
        connect(await saveRecord("account", key, content, null));
        create(false);
        say("Account created. Your encrypted backup is saved.");
      } else {
        const latest = await openRecord("account", key);
        readAll(latest.content);
        connect(latest);
        if (action === "merge") {
          const { progress, studio, merged } = combine(
            data,
            local(),
            latest.content,
          );
          const newVersion = await saveRecord(
            "account",
            key,
            merged,
            latest.version,
          );
          connect(newVersion);
          await mergeProgress(progress);
          writeLocal(localStorage, studioPrefix, mergeTools(local(), studio));
          window.dispatchEvent(new Event("studio-save"));
          say("Sync complete. Both copies include the merged progress.");
        } else
          say("Signed in. Review the counts, then sync to combine progress.");
      }
      tabCode = key;
      update(key);
    } catch (e) {
      warn(
        e instanceof Error
          ? e.message
          : "Couldn’t sync. Check your connection and local storage.",
      );
    } finally {
      work(false);
    }
  }
  return (
    <div className="stack">
      <section className="panel">
        <div className="row spread">
          <h2>{active ? "Your private account" : "Sync across devices"}</h2>
          <span className="tag">
            {active ? "Signed in" : "Local until you sync"}
          </span>
        </div>
        <p>
          Keep a private copy of your answers, saved words, decks, notes,
          imported reading, test history and writing drafts. Your browser
          encrypts the contents before upload. Recordings, chats and room codes
          stay out.
        </p>
        <p>
          <strong>On this device</strong> · {data.attempts.length} answers ·{" "}
          {data.savedWords.length} saved words
        </p>
        {active && remote ? (
          <>
            <div className="inset stack">
              <strong>
                In the cloud · {remote.progress.attempts.length} answers ·{" "}
                {remote.progress.savedWords.length} saved words ·{" "}
                {remote.studio.cards?.length ?? 0} cards
              </strong>
              <p>
                Sync manually after studying. This device wins edits to the same
                item. A merge can bring back deleted items. Local settings stay
                on this device.
              </p>
            </div>
            <div className="row">
              <button
                disabled={busy}
                className="primary"
                onClick={() => run("merge")}
              >
                Sync now
              </button>
              <button disabled={busy} onClick={() => run("open")}>
                Refresh
              </button>
              <button disabled={busy} onClick={() => show(!reveal)}>
                {reveal ? "Hide code" : "Show my code"}
              </button>
              <button disabled={busy} onClick={reset}>
                Sign out
              </button>
            </div>
            {reveal && <Code value={code} kind="Account" />}
            {!confirm ? (
              <button disabled={busy} onClick={() => ask(true)}>
                Delete cloud account
              </button>
            ) : (
              <div className="inset stack">
                <p>
                  This permanently removes the online copy. Your work in this
                  browser stays here.
                </p>
                <div className="row">
                  <button disabled={busy} onClick={() => run("delete")}>
                    Permanently delete online copy
                  </button>
                  <button onClick={() => ask(false)}>Cancel</button>
                </div>
              </div>
            )}
          </>
        ) : creating ? (
          <>
            <p>
              <strong>Keep this code private.</strong> Anyone with it can read,
              change or delete this account. There’s no password reset. Save it
              in a password manager.
            </p>
            <Code value={code} kind="Account" />
            <label className="row">
              <input
                type="checkbox"
                checked={saved}
                onChange={(e) => tick(e.target.checked)}
              />
              I saved my private code
            </label>
            <div className="row">
              <button
                className="primary"
                disabled={!saved || busy}
                onClick={() => run("create")}
              >
                Create and upload encrypted copy
              </button>
              <button disabled={busy} onClick={reset}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              className="primary"
              disabled={busy}
              onClick={() => {
                reset();
                update(newCode("account"));
                create(true);
              }}
            >
              Create a private account
            </button>
            <label>
              Account code
              <input
                type="password"
                autoComplete="off"
                maxLength={80}
                value={code}
                onChange={(e) => update(e.target.value)}
                placeholder="NL-…"
              />
            </label>
            <button disabled={busy || !code.trim()} onClick={() => run("open")}>
              Sign in
            </button>
          </>
        )}
        <small>
          Use the same code on another device. Sign out to clear it from this
          tab. Signing out keeps local study data, so use your own browser
          profile.
        </small>
        {busy && <p role="status">Connecting…</p>}
        {feedback && <p role="status">{feedback}</p>}
        {issue && <p role="alert">{issue}</p>}
      </section>
      <section className="panel">
        <h2>Keep a copy you control</h2>
        <p>
          The hosted service has limited capacity. If your library is too large,
          transfer a file instead.
        </p>
        <div className="row">
          <ToolLink tool="backup">Browser backup</ToolLink>
          <ToolLink tool="rooms">Play with friends</ToolLink>
        </div>
      </section>
    </div>
  );
}
