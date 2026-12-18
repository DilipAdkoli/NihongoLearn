import { readHistory, appendHistory } from "./browserHistory.ts";
import { readDailyGoal, type DailyGoal } from "./dailyGoal.ts";
import {
  readJapaneseTextSize,
  type JapaneseTextSize,
} from "./japaneseTextSize.ts";
import { readOverviewPath, type OverviewPath } from "./overviewPath.ts";
import type { Attempt, StudyData, StudyPreference } from "./storage.types";

export type { Attempt, StudyData } from "./storage.types";

// Separate keys keep writes from different tabs from replacing each other's progress.
const namespace = "nihongolearn:v1:";
const seenPrefix = namespace + "seen:";
const wordPrefix = namespace + "word:";
const attemptPrefix = namespace + "attempt:";

const historySignal = namespace + "history";
let useDatabase = false;
let version = 0;

function readStudy(history: Attempt[] = []): StudyData {
  const storage = globalThis.localStorage;
  const seen: string[] = [];
  const savedWords: string[] = [];
  const attempts: Attempt[] = [];

  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(seenPrefix)) {
      seen.push(key.slice(seenPrefix.length));
    } else if (key?.startsWith(wordPrefix) && storage.getItem(key) === "on") {
      savedWords.push(key.slice(wordPrefix.length));
    } else if (key?.startsWith(attemptPrefix)) {
      const value = storage.getItem(key);
      if (value !== null) attempts.push(JSON.parse(value) as Attempt);
    }
  }

  if (attempts.length) {
    const known = new Set(attempts.map((a) => a.id));
    for (const a of history) if (!known.has(a.id)) attempts.push(a);
  } else for (const a of history) attempts.push(a);
  seen.sort();
  attempts.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  return {
    seen,
    savedWords: savedWords.sort(),
    attempts,
    dailyGoal: readDailyGoal(Number(storage.getItem(namespace + "daily-goal"))),
    overviewPath: readOverviewPath(
      Number(storage.getItem(namespace + "overview-path")),
    ),
    japaneseTextSize: readJapaneseTextSize(
      Number(storage.getItem(namespace + "japanese-text-size")),
    ),
    sound: storage.getItem(namespace + "sound") !== "off",
    romaji: storage.getItem(namespace + "romaji") !== "off",
    darkMode: storage.getItem(namespace + "darkMode") === "on",
  };
}

export async function loadStudy(): Promise<StudyData> {
  try {
    if (!globalThis.indexedDB) throw Error("No IndexedDB");
    const records = await readHistory();
    useDatabase = true;
    return readStudy(records);
  } catch (error) {
    // Never silently hide history if a previously available database cannot open.
    if (useDatabase || globalThis.localStorage.getItem(historySignal) !== null)
      throw error;
    return readStudy();
  }
}

export function subscribeStudyChanges(listener: (study: StudyData) => void) {
  let refresh: number | undefined;
  let active = true;
  function schedule() {
    if (!active || refresh !== undefined) return;
    refresh = window.setTimeout(async () => {
      const observed = version;
      try {
        const study = await loadStudy();
        if (active && observed === version) listener(study);
      } catch {
        /* Keep this tab’s state if storage becomes unavailable. */
      } finally {
        refresh = undefined;
        if (observed !== version) schedule();
      }
    }, 16);
  }
  function changed(event: StorageEvent) {
    if (
      event.storageArea === window.localStorage &&
      (event.key === null || event.key.startsWith(namespace))
    ) {
      version++;
      schedule();
    }
  }

  window.addEventListener("storage", changed);
  return () => {
    active = false;
    window.removeEventListener("storage", changed);
    window.clearTimeout(refresh);
  };
}

export async function markSeen(id: string): Promise<void> {
  globalThis.localStorage.setItem(seenPrefix + id, "1");
}

export async function recordAttempt(attempt: Attempt): Promise<void> {
  await recordAttempts([attempt]);
}

// Existing answers keep their original keys. Do not delete or migrate learner data.
export async function recordAttempts(
  records: readonly Attempt[],
): Promise<void> {
  const storage = globalThis.localStorage;
  const incoming = records.filter(
    (a) => storage.getItem(attemptPrefix + a.id) === null,
  );
  if (!incoming.length) return;
  if (!useDatabase) {
    for (const a of incoming)
      storage.setItem(attemptPrefix + a.id, JSON.stringify(a));
    return;
  }
  let wrote = false;
  try {
    for (let i = 0; i < incoming.length; i += 1000) {
      await appendHistory(incoming.slice(i, i + 1000));
      wrote = true;
      version++;
    }
  } finally {
    // A single small notification per batch wakes existing study tabs.
    if (wrote)
      try {
        storage.setItem(historySignal, Date.now() + "-" + Math.random());
      } catch {
        /* The database write is already durable. */
      }
  }
}

export async function setPreference(
  name: StudyPreference,
  value: boolean,
): Promise<void> {
  globalThis.localStorage.setItem(namespace + name, value ? "on" : "off");
}

export async function setWordSaved(id: string, saved: boolean): Promise<void> {
  const key = wordPrefix + id;
  if (saved) globalThis.localStorage.setItem(key, "on");
  else globalThis.localStorage.removeItem(key);
}

export async function setDailyGoal(goal: DailyGoal): Promise<void> {
  globalThis.localStorage.setItem(namespace + "daily-goal", String(goal));
}

export async function setOverviewPath(path: OverviewPath): Promise<void> {
  globalThis.localStorage.setItem(namespace + "overview-path", String(path));
}

export async function setJapaneseTextSize(
  size: JapaneseTextSize,
): Promise<void> {
  globalThis.localStorage.setItem(
    namespace + "japanese-text-size",
    String(size),
  );
}
