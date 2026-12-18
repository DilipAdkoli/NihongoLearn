import { useSpeech } from "./browser";
import { useEffect, useState } from "react";
import { Link } from "expo-router";
import type { ReactNode } from "react";
import { addCards, type Card } from "./cards";
import { uniqueId, useStored } from "./browser";

export function ToolLink({
  tool,
  children,
  params = {},
  primary = false,
}: {
  tool: string;
  children: ReactNode;
  params?: Record<string, string>;
  primary?: boolean;
}) {
  return (
    <Link
      className={primary ? "btn primary" : "btn"}
      href={{ pathname: "/studio", params: { tool, ...params } }}
      asChild
    >
      <a>{children}</a>
    </Link>
  );
}
export function Voice({ text }: { text: string }) {
  const audio = useSpeech();
  return (
    <div className="row">
      <button onClick={() => audio.speak(text)}>Listen</button>
      <button onClick={() => audio.speak(text, 0.65)}>Slow</button>
      {audio.playing && <button onClick={audio.stop}>Stop</button>}
      {audio.error && <small role="alert">{audio.error}</small>}
    </div>
  );
}
export function AddCard({
  front,
  reading = "",
  back,
  deck = "My words",
  note = "",
}: {
  front: string;
  reading?: string;
  back: string;
  deck?: string;
  note?: string;
}) {
  const [cards, save, error] = useStored<Card[]>("cards", []);
  const added = cards.some(
    (c) =>
      c.front === front &&
      c.back === back &&
      c.reading === reading &&
      c.deck === deck,
  );
  return (
    <>
      <button
        disabled={added || !front || !back}
        onClick={() =>
          save((old) =>
            addCards(old, [{ front, reading, back, deck, note }], uniqueId),
          )
        }
      >
        {added ? "Saved to " + deck : "Save to " + deck}
      </button>
      {error && <small role="alert">{error}</small>}
    </>
  );
}

export function useData<T>(file: string, enabled = true) {
  const [value, setValue] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const ctrl = new AbortController();
    setFailed(false);
    fetch("/reference/" + file + ".json", { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw Error("Reference unavailable");
        return r.json();
      })
      .then((data) => {
        if (!ctrl.signal.aborted) setValue(data);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setFailed(true);
      });
    return () => ctrl.abort();
  }, [file, retry, enabled]);
  return [
    value,
    failed ? (
      <button onClick={() => setRetry(retry + 1)}>
        Reference unavailable · Retry
      </button>
    ) : (
      <p role="status">Opening reference…</p>
    ),
  ] as const;
}
