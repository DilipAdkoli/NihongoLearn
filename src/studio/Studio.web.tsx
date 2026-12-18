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
import { DirectoryView, FavoriteButton } from "./DirectoryView";
import { Challenges } from "./Challenges";
import { Guided } from "./Guided";
import { Revision } from "./Revision";
import { Scan } from "./Scan";
import { Pronunciation } from "./Pronunciation";
import { Stories } from "./Stories";
import { Memory } from "./Memory";
import { Offline } from "./Offline";
import { Workshop } from "./Workshop";
import { Course } from "./Course";
import { Account } from "./Account";
import { Rooms } from "./Rooms";
import { Guide } from "./Guide";
const views = {
  guide: Guide,
  rooms: Rooms,
  account: Account,
  course: Course,
  offline: Offline,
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
        <div className="row spread">
          <h1>{active?.label ?? "Study tools"}</h1>
          {active && <FavoriteButton id={active.id} label={active.label} />}
        </div>
        {active ? <active.View /> : <DirectoryView />}
      </div>
    </main>
  );
}
