import type { StudyData } from "../storage.types";
import { mergeTools, readAll, exportAll, type ToolData } from "./portable.ts";
export function combine(data: StudyData, local: ToolData, content: string) {
  const { progress, studio } = readAll(content);
  const attempts = new Map(progress.attempts.map((a) => [a.id, a]));
  for (const a of data.attempts) attempts.set(a.id, a);
  const result = {
    ...data,
    attempts: Array.from(attempts.values()).sort(
      (a, b) => a.at - b.at || a.id.localeCompare(b.id),
    ),
    seen: [...new Set([...data.seen, ...progress.seen])],
    savedWords: [...new Set([...data.savedWords, ...progress.savedWords])],
  };
  const tools = mergeTools(local, studio);
  return {
    progress,
    studio: tools,
    merged: exportAll(result, tools, new Date()),
  };
}
