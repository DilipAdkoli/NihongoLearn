import { Link } from "expo-router";
import { useEffect, useState } from "react";
import { useStored } from "./browser";
import { type Focus, clock, remaining } from "./focus";

export function useTimer() {
  const [timer, set, error] = useStored<Focus | null>("focusTimer", null);
  const [now, refresh] = useState(Date.now);
  useEffect(() => {
    refresh(Date.now());
    if (!timer?.until) return;
    const id = setInterval(() => {
      refresh(Date.now());
      if (timer.until <= Date.now()) clearInterval(id);
    }, 500);
    return () => clearInterval(id);
  }, [timer?.until]);
  return { timer, set, error, left: timer ? remaining(timer, now) : 0 };
}
export function FocusBadge() {
  const { timer, left } = useTimer();
  if (!timer) return null;
  return (
    <Link href="/studio?tool=plan" asChild>
      <a className="study-timer" aria-label="Open focus timer">
        {left === 0 ? "Done" : (timer.until ? "" : "Ⅱ ") + clock(left)}
      </a>
    </Link>
  );
}
