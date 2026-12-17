import { useState, useRef, useEffect } from "react";
type Recognizer = {
  processLocally: boolean;
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: (event: {
    results: { [index: number]: { [index: number]: { transcript: string } } };
  }) => void;
  onerror: () => void;
  onend: () => void;
};
type API = {
  new (): Recognizer;
  available?: (config: object) => Promise<string>;
  install?: (config: object) => Promise<boolean>;
};
const options = { langs: ["ja-JP"], processLocally: true };
export function Transcribe() {
  const rec = useRef<Recognizer | null>(null);
  const [text, show] = useState("");
  const [status, change] = useState("");
  const [error, warn] = useState("");
  const host = globalThis as typeof globalThis & {
    SpeechRecognition?: API;
    webkitSpeechRecognition?: API;
  };
  const api = host.SpeechRecognition ?? host.webkitSpeechRecognition;
  const eligible = api?.available && "processLocally" in api.prototype;
  useEffect(
    () => () => {
      const r = rec.current;
      rec.current = null;
      r?.abort();
    },
    [],
  );
  if (!eligible)
    return (
      <small>
        Offline Japanese transcription isn’t supported in this browser. You can
        still record and compare.
      </small>
    );
  async function check(install = false) {
    try {
      change("checking");
      warn("");
      if (install && api?.install && !(await api.install(options)))
        throw Error();
      const state = await api?.available?.(options);
      if (!state || state === "unavailable") throw Error();
      change(state);
    } catch {
      change("");
      warn(
        "The device’s Japanese speech pack is unavailable. Try recording and replaying instead.",
      );
    }
  }
  function stop() {
    const r = rec.current;
    rec.current = null;
    r?.abort();
    change("available");
  }
  function listen() {
    if (!api || status !== "available") return;
    try {
      const r = new api();
      r.processLocally = true;
      if (!r.processLocally) throw Error();
      show("");
      warn("");
      change("listening");
      r.lang = "ja-JP";
      rec.current = r;
      r.onresult = (e) => {
        if (rec.current === r) show(e.results[0][0].transcript);
      };
      r.onerror = () => {
        if (rec.current === r) {
          warn(
            "Couldn’t recognize speech. Check the microphone and try again.",
          );
          stop();
        }
      };
      r.onend = () => {
        if (rec.current === r) {
          change("available");
          rec.current = null;
        }
      };
      r.start();
    } catch {
      stop();
      warn("Local recognition could not start. Try recording instead.");
    }
  }
  return (
    <details>
      <summary>On-device transcription</summary>
      <div className="stack">
        <p>
          Speak a fresh line to the microphone and compare the transcript
          yourself. Recognition may confuse similar sounds and spellings. This
          requires an installed Japanese speech pack.
        </p>
        {status === "available" ? (
          <button onClick={listen}>Speak for transcript</button>
        ) : status === "listening" ? (
          <button onClick={stop}>Cancel listening</button>
        ) : status === "downloadable" && api.install ? (
          <button onClick={() => check(true)}>
            Install Japanese speech pack
          </button>
        ) : status === "checking" ? (
          <p role="status">Checking language pack…</p>
        ) : (
          <button onClick={() => check()}>
            {status === "downloading"
              ? "Downloading · Check again"
              : "Check Japanese support"}
          </button>
        )}
        {text && (
          <p className="inset jp" lang="ja" role="status">
            {text}
          </p>
        )}
        {error && <small role="alert">{error}</small>}
      </div>
    </details>
  );
}
