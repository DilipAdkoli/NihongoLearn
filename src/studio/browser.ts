import { useEffect, useState, useSyncExternalStore, useMemo } from "react";
import { useStudy } from "../study";
import type { Attempt } from "../storage.types";

export const studioPrefix = "nihongolearn:studio:1:";
export function uniqueId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    Date.now().toString(36) + "-" + Math.random().toString(36).slice(2)
  );
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("studio-save", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("studio-save", update);
  };
}
export function useStored<T>(key: string, initial: T) {
  const name = studioPrefix + key;
  const read = () => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  };
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const parsed = useMemo(() => {
    if (raw === null) return;
    try {
      return { value: JSON.parse(raw) as T };
    } catch {
      return;
    }
  }, [raw]);
  const value = parsed ? parsed.value : initial;
  const damaged = raw !== null && !parsed;
  const [error, setError] = useState("");
  function save(next: T | ((old: T) => T)) {
    try {
      const current = read();
      const result =
        typeof next === "function"
          ? (next as (old: T) => T)(
              current === null ? initial : JSON.parse(current),
            )
          : next;
      localStorage.setItem(name, JSON.stringify(result));
      setError("");
      window.dispatchEvent(new Event("studio-save"));
      return true;
    } catch {
      setError(
        "Couldn’t save on this device. Check your browser’s storage and try again.",
      );
      return false;
    }
  }
  return [
    value,
    save,
    error ||
      (damaged ? "Can’t read this saved item. Restore it from a backup." : ""),
  ] as const;
}

export function useRecorder() {
  const { answer } = useStudy();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function record(
    kanaId: string,
    response: string,
    correct: boolean,
    mode: Attempt["mode"] = "recognition",
    id = uniqueId(),
  ) {
    setSaving(true);
    try {
      await answer({
        id,
        kanaId,
        answer: response,
        correct,
        mode,
        at: Date.now(),
      });
      setError("");
      return true;
    } catch {
      setError("Your answer couldn’t be saved. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }
  return { record, saving, error };
}

export function useSpeech() {
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  function stop() {
    window.speechSynthesis?.cancel();
    setPlaying(false);
  }
  function speak(text: string, rate = 0.9) {
    stop();
    setError("");
    const unavailable =
      "Japanese speech is unavailable. Install a Japanese voice in your browser or device settings.";
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) {
      setError(unavailable);
      return;
    }
    const voices = synth.getVoices();
    const voice =
      voices.find((v) => v.lang.startsWith("ja") && v.localService) ??
      voices.find((v) => v.lang.startsWith("ja"));
    if (voices.length && !voice) {
      setError(unavailable);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    if (voice) utterance.voice = voice;
    utterance.rate = rate;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = (e) => {
      setPlaying(false);
      if (!["canceled", "interrupted"].includes(e.error)) setError(unavailable);
    };
    setPlaying(true);
    synth.speak(utterance);
  }
  return { speak, stop, playing, error };
}

export function download(text: string, fileName: string, type = "text/plain") {
  const anchor = document.createElement("a");
  const url = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
