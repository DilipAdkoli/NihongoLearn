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
import { Sensei } from "./Sensei";
import { catalog } from "./catalog";
import { useState } from "react";
import { Challenges } from "./Challenges";
import { Guided } from "./Guided";
import { Revision } from "./Revision";
import { Scan } from "./Scan";
import { Pronunciation } from "./Pronunciation";
import { Stories } from "./Stories";
import { Memory } from "./Memory";
import { Workshop } from "./Workshop";
const views = {
  stories: Stories,
  retention: Memory,
  workshop: Workshop,
  voice: Pronunciation,
  scan: Scan,
  revision: Revision,
  path: Guided,
  challenges: Challenges,
  sensei: Sensei,
  backup: Transfer,
  journal: Journal,
  speak: Roleplay,
  reader: Reader,
  forms: Conjugation,
  plan: Planner,
  exam: Exams,
  kanji: Characters,
  words: Words,
  decks: Decks,
};
const tools = catalog.map((t) => ({ ...t, View: views[t.id] }));
export default function Studio() {
  const params = useLocalSearchParams<{ tool?: string }>();
  const { data } = useStudy();
  const [query, search] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/);
  const visible = tools.filter((tool) =>
    terms.every((term) =>
      [tool.label, tool.summary, tool.keywords, tool.symbol]
        .join(" ")
        .toLowerCase()
        .includes(term),
    ),
  );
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
          <>
            <input
              type="search"
              placeholder="Find a tool or skill…"
              aria-label="Find a tool"
              value={query}
              maxLength={100}
              onChange={(e) => search(e.target.value)}
            />
            {!visible.length && (
              <p role="status">
                No matching tool.{" "}
                <Link href="/learn" asChild>
                  <a>Search all lessons</a>
                </Link>
              </p>
            )}
            <div className="grid">
              {visible.map((tool) => (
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
          </>
        )}
      </div>
    </main>
  );
}
