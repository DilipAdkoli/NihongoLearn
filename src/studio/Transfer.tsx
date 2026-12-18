import { ToolLink } from "./ui";
import { useState } from "react";
import { useStudy } from "../study";
import { download, studioPrefix } from "./browser";
import {
  readAll,
  readLocal,
  writeLocal,
  mergeTools,
  exportAll,
  type ToolData,
} from "./portable";
import type { StudyData } from "../storage.types";

function Summary({
  study,
  studio,
}: {
  study: Pick<StudyData, "attempts" | "savedWords" | "seen">;
  studio: ToolData;
}) {
  const counts = [
    ["answers", study.attempts.length],
    ["saved words", study.savedWords.length],
    ["items seen", study.seen.length],
    ["favorite tools", studio.favorites?.length ?? 0],
    ["custom cards", studio.cards?.length ?? 0],
    ["kanji notes", Object.keys(studio.mnemonics ?? {}).length],
    ["imported texts", studio.books?.length ?? 0],
    ["reading positions", Object.keys(studio.bookmarks ?? {}).length],
    ["journal entries", studio.entries?.length ?? 0],
    ["custom lessons", studio.packs?.length ?? 0],
    ["speaking ratings", studio.voiceLog?.length ?? 0],
    ["saved tests", studio.papers?.length ?? 0],
  ];
  return (
    <div className="row">
      {counts.map(([k, v]) => (
        <span key={k} className="tag">
          {v} {k}
        </span>
      ))}
      {studio.draft?.body && <span className="tag">Writing draft</span>}
      {studio.profile && <span className="tag">Plan profile</span>}
      {studio.paper && <span className="tag">Test in progress</span>}
    </div>
  );
}

export function Transfer() {
  const { data, mergeProgress } = useStudy();
  const [error, warn] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState<ReturnType<typeof readAll>>();
  const [withTools, include] = useState(true);
  let local: ToolData;
  try {
    local = readLocal(localStorage, studioPrefix);
  } catch {
    return (
      <p role="alert">
        One or more saved items can’t be opened. Your learning history is still
        available through Export progress in Settings.
      </p>
    );
  }
  function fullBackup() {
    try {
      const date = new Date();
      const content = exportAll(
        data,
        readLocal(localStorage, studioPrefix),
        date,
      );
      download(
        content,
        "nihongolearn-browser-" + date.toISOString().slice(0, 10) + ".json",
        "application/json",
      );
      warn("");
      setNotice("Download started. Keep this file private.");
    } catch {
      warn("Couldn't create your file. Check browser storage.");
    }
  }
  async function inspect(file: File) {
    setPending(true);
    setPreview(undefined);
    warn("");
    setNotice("");
    include(true);
    try {
      if (file.size > 20 * 1024 * 1024) throw Error();
      setPreview(readAll(await file.text()));
    } catch {
      warn(
        "Couldn’t open the file. Select a valid NihongoLearn JSON backup under 20 MB. Nothing was imported.",
      );
    } finally {
      setPending(false);
    }
  }
  async function merge() {
    if (!preview || pending) return;
    setPending(true);
    warn("");
    setNotice("");
    try {
      await mergeProgress(preview.progress);
      if (withTools) {
        const source = readLocal(localStorage, studioPrefix);
        writeLocal(
          localStorage,
          studioPrefix,
          mergeTools(source, preview.studio),
        );
        window.dispatchEvent(new Event("studio-save"));
      }
      setNotice("Backup merged. Items already on this device were kept.");
      setPreview(undefined);
    } catch {
      warn(
        "Couldn’t finish importing. Some answers may have been added. Free browser storage and retry. Duplicate answer IDs are skipped.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="stack">
      <section className="panel">
        <h2>On this browser</h2>
        <ToolLink tool="account">Sync with a private account</ToolLink>
        <Summary study={data} studio={local} />
        <p>
          Your work is saved in this browser on this site. To move it to another
          device, download a file here and open it in this tool on the other
          device.
        </p>
        <p className="sub">
          The plain JSON file includes your answers, custom decks, plan, tests,
          notes, imported text and writing drafts. Keep it private. It excludes
          audio, video, recordings and tutor conversations.
        </p>
        <button className="primary" onClick={fullBackup} disabled={pending}>
          Download browser backup
        </button>
        {notice && <p role="status">{notice}</p>}
      </section>
      <section className="panel">
        <h2>Restore from file</h2>
        <p>
          Review the contents before importing. You can also load a progress
          file from Settings.
        </p>
        <label>
          Choose a backup
          <input
            type="file"
            accept=".json,application/json"
            disabled={pending}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void inspect(f);
            }}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        {preview && (
          <div className="inset stack">
            <h3>File contents</h3>
            <Summary study={preview.progress} studio={preview.studio} />
            {!!Object.keys(preview.studio).length && (
              <label>
                <input
                  type="checkbox"
                  checked={withTools}
                  disabled={pending}
                  onChange={() => include(!withTools)}
                />{" "}
                Include study tools and personal writing
              </label>
            )}
            <p>
              Answers merge by ID. Existing cards, notes, profile and
              preferences win conflicts. Test history holds 30 results. Your
              current test and unfinished writing stay in place.
            </p>
            <div className="row">
              <button className="primary" onClick={merge} disabled={pending}>
                Merge backup
              </button>
              <button disabled={pending} onClick={() => setPreview(undefined)}>
                Cancel
              </button>
            </div>
          </div>
        )}
        {pending && <p role="status">Processing file…</p>}
      </section>
    </div>
  );
}
