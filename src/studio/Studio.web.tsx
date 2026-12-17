import { Link, useLocalSearchParams } from "expo-router";
import type { CSSProperties } from "react";
import { useStudy } from "../study";
import { japaneseTextSizes } from "../japaneseTextSize";
import { Characters, Words } from "./Reference";
import { Decks } from "./Decks";

import { Exams } from "./Exams";
import { Planner } from "./Planner";
import { Conjugation } from "./Conjugation";
import { Reader } from "./Reader";
import { Roleplay } from "./Roleplay";
import { Journal } from "./Journal";
import { Transfer } from "./Transfer";
const tools = [
  {
    id: "backup",
    label: "Browser backup",
    symbol: "保",
    summary:
      "Move progress, decks, writing, reading notes and tests between browsers.",
    View: Transfer,
  },
  {
    id: "journal",
    label: "Writing journal",
    symbol: "記",
    summary:
      "Use prompts, convert romaji to kana and keep your drafts and revisions.",
    View: Journal,
  },
  {
    id: "speak",
    label: "Roleplay",
    symbol: "話",
    summary: "Choose, type or record your replies in 17 everyday situations.",
    View: Roleplay,
  },
  {
    id: "reader",
    label: "Reading & subtitles",
    symbol: "読",
    summary:
      "Read with furigana, tap words, shadow local media and save sentences.",
    View: Reader,
  },
  {
    id: "forms",
    label: "Conjugation",
    symbol: "変",
    summary:
      "Compare verb and adjective endings, then type the form from memory.",
    View: Conjugation,
  },
  {
    id: "plan",
    label: "Personal plan",
    symbol: "歩",
    summary:
      "Choose a daily pace, review weak skills and track your streak and milestones.",
    View: Planner,
  },
  {
    id: "exam",
    label: "JLPT practice",
    symbol: "試",
    summary:
      "Take a placement check or practice N5–N1 with a timer and section reports.",
    View: Exams,
  },
  {
    id: "kanji",
    label: "Kanji explorer",
    symbol: "字",
    summary:
      "Follow stroke order, write from memory and study by grade or JLPT band.",
    View: Characters,
  },
  {
    id: "words",
    label: "Word dictionary",
    symbol: "語",
    summary: "Look up common words, listen and save a specific meaning.",
    View: Words,
  },
  {
    id: "decks",
    label: "My decks",
    symbol: "札",
    summary: "Create or import cards. Review them with six practice modes.",
    View: Decks,
  },
] as const;

export default function Studio() {
  const params = useLocalSearchParams<{ tool?: string }>();
  const { data } = useStudy();
  const active = tools.find((t) => t.id === params.tool);
  return (
    <main
      className="nl"
      data-dark={data.darkMode}
      style={
        {
          "--jp": japaneseTextSizes[data.japaneseTextSize].scale,
        } as CSSProperties
      }
    >
      <div className="stack" key={JSON.stringify(params)}>
        {active && (
          <div className="row spread">
            <Link href="/studio" asChild>
              <a>‹ All study tools</a>
            </Link>
            <Link href="/daily-plan" asChild>
              <a>Daily plan</a>
            </Link>
          </div>
        )}
        <h1>{active?.label ?? "Study tools"}</h1>
        {active ? (
          <active.View />
        ) : (
          <div className="grid">
            {tools.map((tool) => (
              <Link
                key={tool.id}
                href={{ pathname: "/studio", params: { tool: tool.id } }}
                asChild
              >
                <a className="panel tool">
                  <span className="seal" lang="ja">
                    {tool.symbol}
                  </span>
                  <h2>{tool.label}</h2>
                  <span className="sub">{tool.summary}</span>
                </a>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
