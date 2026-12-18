import { useEffect, useRef, useState } from "react";
import { applyOfflineUpdate, useOfflineState } from "../useOfflineState";
import { ToolLink } from "./ui";
import {
  listFiles,
  prepareScanner,
  scannerFiles,
  removeScanner,
  type inventory,
} from "./offlineFiles";
const message = {
  local:
    "Open the hosted website or exported build to save lessons for offline use.",
  unavailable:
    "Offline storage is unavailable here. Use HTTPS or localhost and allow site data.",
  loading: "Downloading lessons and audio. Keep this tab open.",
  ready: "Your offline lesson download is active.",
  update:
    "An updated edition is ready. Save any unfinished work before reloading.",
};
export function Offline() {
  const state = useOfflineState();
  const [details, view] = useState<ReturnType<typeof inventory>>();
  const [issue, warn] = useState("");
  const [busy, pending] = useState("");
  const [done, progress] = useState(0);
  const [confirm, ask] = useState(false);
  const [notice, say] = useState("");
  const [online, connect] = useState(
    () => typeof navigator === "undefined" || navigator.onLine,
  );
  const operation = useRef<AbortController | null>(null);
  const ready = state === "ready" || state === "update";
  async function refresh() {
    warn("");
    try {
      view(await listFiles());
    } catch {
      warn(
        "Can’t inspect these downloads yet. Update the app or reconnect and try again.",
      );
    }
  }
  useEffect(() => {
    function onChange() {
      connect(navigator.onLine);
    }
    window.addEventListener("online", onChange);
    window.addEventListener("offline", onChange);
    return () => {
      operation.current?.abort();
      window.removeEventListener("online", onChange);
      window.removeEventListener("offline", onChange);
    };
  }, []);
  useEffect(() => {
    if (ready) void refresh();
  }, [state]);
  async function manage(task: "download" | "remove" | "update") {
    if (operation.current) return;
    const ctrl = new AbortController();
    operation.current = ctrl;
    pending(task);
    say("");
    warn("");
    ask(false);
    try {
      if (task === "update") {
        const worker = await navigator.serviceWorker.getRegistration();
        if (!worker) throw Error();
        await worker.update();
        say(
          worker.installing
            ? "An update is downloading."
            : worker.waiting
              ? "Use Update app to load the new version."
              : "No new update found.",
        );
      } else if (task === "remove") {
        const current = await removeScanner();
        if (current.saved.length) throw Error();
        view(current);
        say("Scanner files removed. Your lessons and progress are still here.");
      } else {
        const current = await prepareScanner(ctrl.signal, progress);
        view(current);
        say("Horizontal and vertical Japanese are available offline.");
      }
    } catch {
      await refresh();
      if (ctrl.signal.aborted) say("Download paused. You can resume later.");
      else
        warn(
          task === "remove"
            ? "Couldn’t remove the scanner files. Try again."
            : "Check your connection and free storage, then retry. Downloaded files can be reused.",
        );
    } finally {
      operation.current = null;
      pending("");
    }
  }
  return (
    <div className="stack">
      <section className="panel">
        <div className="row spread">
          <h2>On this device</h2>
          <span className="tag">{online ? "Online" : "Offline"}</span>
        </div>
        <p role="status">{message[state]}</p>
        {details && (
          <div className="inset stack">
            <span>Lessons · {details.shell ? "Saved" : "Incomplete"}</span>
            <span>Bundled audio · {details.audio} clips</span>
            <span>
              Japanese guide · {details.guide ? "Saved" : "Incomplete"}
            </span>
            <small>
              Listening exercises use a Japanese voice on your device. The
              optional LibriVox books stream online.
            </small>
            <span>Dictionary · {details.words ? "Saved" : "Incomplete"}</span>
            <span>
              Kanji and stroke guides ·{" "}
              {details.writing ? "Saved" : "Incomplete"}
            </span>
          </div>
        )}
        {ready && (
          <div className="row">
            <button disabled={!!busy} onClick={() => void refresh()}>
              Refresh status
            </button>
            {state === "update" ? (
              <button
                className="primary"
                disabled={!!busy}
                onClick={applyOfflineUpdate}
              >
                Update and reload
              </button>
            ) : (
              <button
                disabled={!online || !!busy}
                onClick={() => void manage("update")}
              >
                {busy === "update" ? "Checking…" : "Check for updates"}
              </button>
            )}
          </div>
        )}
        <small>
          Browser data can be cleared when storage is low. Save a backup before
          changing devices or clearing site data.
        </small>
        <ToolLink tool="backup">Back up my progress</ToolLink>
      </section>
      <section className="panel">
        <h2>Japanese photo scanner</h2>
        <p>
          Download the scanner and both language models before you travel. The
          full set needs about 16 MB. Images stay on this device.
        </p>
        {details && (
          <>
            <progress
              aria-label="Scanner downloads"
              max={scannerFiles.length}
              value={busy === "download" ? done : details.saved.length}
            />
            <strong>
              {busy === "download" ? done : details.saved.length} of{" "}
              {scannerFiles.length} files saved
            </strong>
            <div className="row">
              {details.missing.length > 0 && busy !== "download" && (
                <button
                  disabled={!online || !!busy}
                  className="primary"
                  onClick={() => void manage("download")}
                >
                  {details.saved.length
                    ? "Complete download"
                    : "Download offline scanner"}
                </button>
              )}
              {busy === "download" && (
                <button onClick={() => operation.current?.abort()}>
                  Pause download
                </button>
              )}
              <ToolLink tool="scan">Open scanner</ToolLink>
              {!!details.saved.length && !confirm && (
                <button disabled={!!busy} onClick={() => ask(true)}>
                  Remove scanner download
                </button>
              )}
            </div>
            {confirm && (
              <div className="inset stack">
                <p>
                  This removes only the optional scanner files from the app
                  cache. The next online scan downloads the files it needs.
                </p>
                <div className="row">
                  <button onClick={() => void manage("remove")}>
                    Confirm removal
                  </button>
                  <button onClick={() => ask(false)}>Keep files</button>
                </div>
              </div>
            )}
          </>
        )}
        {notice && <p role="status">{notice}</p>}
        {issue && <p role="alert">{issue}</p>}
      </section>
      <section className="panel">
        <h2>Study from your home screen</h2>
        <p>
          Open this site in your phone’s browser. Look for Install app or Add to
          Home Screen in the browser menu or Share menu. Wait for the offline
          download to finish before disconnecting.
        </p>
        <p className="sub">
          Japanese system voices, transcription and device AI depend on your
          browser’s installed language support. Reopen your own audio or video
          files after reloading.
        </p>
      </section>
    </div>
  );
}
