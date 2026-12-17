import { FocusControls } from "./FocusControls";
import { Link } from "expo-router";
import { useMemo, useState } from "react";
import { useStudy } from "../study";
import { reviewQueue } from "../review";
import { particleIds } from "../particlePrompts";
import { vocabularyReviewQueue } from "../vocabularyReview";
import { vocabularyWordIds } from "../vocabulary";
import { savedWordRecallQueue } from "../savedWordReview";
import { glossaryEntries } from "../glossaryEntries";
import { useReviewQueue } from "../useReviewQueue";
import { useStored, download } from "./browser";
import { activities, insights } from "./insights";
import { ToolLink } from "./ui";
import { daysTo } from "./examScoring";
import type { Card } from "./cards";

const focusOptions: Record<string, [string, string]> = {
  "Everyday conversation": ["Practice a dialogue", "/conversation"],
  Travel: ["Continue the travel path", "/travel-path"],
  Kana: ["Practice a kana row", "/hiragana-path"],
  Reading: ["Read a short passage", "/reading"],
  JLPT: ["Continue your practice band", "/studio?tool=path"],
  Speaking: ["Practice a spoken reply", "/studio?tool=speak"],
  Writing: ["Try a writing prompt", "/studio?tool=journal"],
  Kanji: ["Study a character", "/studio?tool=kanji"],
  Vocabulary: ["Practice your deck", "/studio?tool=decks"],
};
const defaults = {
  name: "",
  focus: "Everyday conversation",
  minutes: 10,
  pace: "Steady",
  showStreak: true,
};
export function Planner() {
  const { data } = useStudy();
  const { queue, now } = useReviewQueue(data);
  const [profile, save, error] = useStored("profile", defaults);
  const [cards] = useStored<Card[]>("cards", []);
  const [date] = useStored("examDate", "");
  const [level] = useStored("level", "N5");
  const [report, setReport] = useState(false);
  const summary = useMemo(
    () => insights(data.attempts, new Date(now)),
    [data.attempts, now],
  );
  const {
    week,
    previous,
    skills,
    weak,
    streak,
    period,
    xp,
    days,
    today,
    milestones,
  } = summary;
  const due = [
    ...queue,
    ...vocabularyReviewQueue(data, vocabularyWordIds, now),
    ...savedWordRecallQueue(data, glossaryEntries, now),
    ...reviewQueue(data, particleIds, now),
  ].filter((c) => c.dueAt <= now).length;
  const deckDue = reviewQueue(
    data,
    cards.map((c) => c.id),
    now,
  ).filter((c) => c.dueAt <= now).length;
  const focus = focusOptions[profile.focus] ?? focusOptions[defaults.focus];
  const plan: Array<[string, string, string]> = [];
  if (due)
    plan.push([
      "Recall due items",
      "/review",
      due + " scheduled items are ready.",
    ]);
  if (deckDue)
    plan.push([
      "Review custom cards",
      "/studio?tool=decks&deck=All%20cards",
      deckDue + " of your own cards are due.",
    ]);
  if (weak)
    plan.push([
      "Revisit " + weak.name,
      [
        "My lessons",
        "Conjugation",
        "Level paths",
        "Stories",
        "Dictation",
        "Culture",
        "Roleplay",
        "JLPT",
        "Dictionary",
        "My decks",
        "Kana cards",
      ].includes(weak.name)
        ? "/studio?tool=revision"
        : (activities[weak.name] ?? "/mistakes"),
      weak.total -
        weak.correct +
        " of " +
        weak.total +
        " latest answers need another try.",
    ]);
  plan.push([
    focus[0],
    focus[1],
    "Your focus is " + profile.focus.toLowerCase() + ".",
  ]);
  if (!weak)
    plan.push([
      "Check what you remember",
      "/beginner-check",
      "Test a mix of skills without hints.",
    ]);
  plan.push([
    "Follow your study path",
    "/daily-plan",
    "Continue the next lesson on your path.",
  ]);
  const blocks = plan
    .filter((v, i, a) => a.findIndex((other) => other[1] === v[1]) === i)
    .slice(0, Math.max(1, Math.floor(profile.minutes / 5)));
  const goal =
    data.dailyGoal ||
    Math.max(
      1,
      Math.round(
        profile.minutes *
          (profile.pace === "Light"
            ? 0.5
            : profile.pace === "Intensive"
              ? 1.5
              : 1),
      ),
    );
  const weeklyGoal = goal * 5;
  const reportText = [
    "NihongoLearn · " + (profile.name || "Learner"),
    "Seven days ending " + period[27].day,
    week + " answers this week, " + previous + " the week before.",
    xp + " XP · " + days + " active days",
    "Latest answers by skill",
    ...skills.map((s) => s.name + " " + s.correct + "/" + s.total),
    "Next session",
    ...blocks.map(([title, , reason]) => title + " — " + reason),
  ].join("\n");
  return (
    <div className="stack">
      <div className="panel">
        <div className="row spread">
          <h2>{profile.name ? profile.name + "’s plan" : "Today’s plan"}</h2>
          <span className="tag">{profile.minutes} min</span>
        </div>
        <div className="row">
          <span>
            {today} of {goal} questions today
          </span>
          {today >= goal && <strong>Goal reached</strong>}
        </div>
        <progress
          aria-label="Daily questions"
          value={Math.min(today, goal)}
          max={goal}
        />
        <details open={data.attempts.length === 0 || undefined}>
          <summary>Personalize this plan</summary>
          <div className="grid">
            <label>
              Display name
              <input
                value={profile.name}
                maxLength={32}
                placeholder="Learner"
                onChange={(e) => save({ ...profile, name: e.target.value })}
              />
            </label>
            <label>
              Study focus
              <select
                value={profile.focus}
                onChange={(e) => save({ ...profile, focus: e.target.value })}
              >
                {Object.keys(focusOptions).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Daily time
              <select
                value={profile.minutes}
                onChange={(e) => save({ ...profile, minutes: +e.target.value })}
              >
                {[5, 10, 20, 30].map((n) => (
                  <option key={n} value={n}>
                    {n} minutes
                  </option>
                ))}
              </select>
            </label>
            <label>
              Pace
              <select
                value={profile.pace}
                onChange={(e) => save({ ...profile, pace: e.target.value })}
              >
                {["Light", "Steady", "Intensive"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <div>
            <label>
              <input
                type="checkbox"
                checked={profile.showStreak}
                onChange={(e) =>
                  save({ ...profile, showStreak: e.target.checked })
                }
              />{" "}
              Show study streak
            </label>
          </div>
          <small>
            {data.dailyGoal
              ? "Your question goal in Settings takes priority over pace."
              : "Pace sets the daily question target for your chosen time."}
          </small>
        </details>
        {error && <p role="alert">{error}</p>}
        {date && daysTo(date, new Date(now)) >= 0 && (
          <ToolLink tool="exam">
            {level} · {daysTo(date, new Date(now))} days to your target
          </ToolLink>
        )}
      </div>
      <ToolLink tool="retention">Explore memory and recall</ToolLink>
      <FocusControls minutes={profile.minutes} />
      {blocks.map(([heading, href, reason], i) => (
        <div className="panel" key={href}>
          <div className="row spread">
            <h3>{heading}</h3>
            <small>
              {Math.floor(profile.minutes / blocks.length) +
                (i < profile.minutes % blocks.length ? 1 : 0)}{" "}
              minutes
            </small>
          </div>
          <p className="sub">{reason}</p>
          <Link href={href} asChild>
            <a className={i === 0 ? "btn primary" : "btn"}>{heading} ›</a>
          </Link>
        </div>
      ))}
      <div className="panel">
        <h2>Activity</h2>
        <div className="row">
          <strong>
            Level {1 + Math.floor(xp / 250)} · {xp} XP
          </strong>
          <span className="tag">{days} study days</span>
          {profile.showStreak && (
            <span className="tag">{streak} day streak</span>
          )}
        </div>
        <small>
          Earn 10 XP for correct recall and 5 for other correct answers. Every
          250 XP earns a level.
        </small>
        <div className="activity-days">
          {period.map((day) => (
            <span
              key={day.day}
              title={day.day + " · " + day.count + " answers"}
              style={{
                backgroundColor:
                  day.count >= goal
                    ? "#38705a"
                    : day.count
                      ? "#95b39b"
                      : "var(--muted)",
                color:
                  day.count >= goal
                    ? "white"
                    : day.count
                      ? "#183627"
                      : "var(--sub)",
              }}
            >
              {Number(day.day.slice(-2))}
            </span>
          ))}
        </div>
        <p>
          {week} answers in the last seven days · {previous} the week before
        </p>
        <label>
          Weekly challenge · {Math.min(week, weeklyGoal)} / {weeklyGoal}
          <progress max={weeklyGoal} value={Math.min(week, weeklyGoal)} />
        </label>
        <ToolLink tool="revision">Review study tools</ToolLink>
        <ToolLink tool="challenges">Daily and weekly challenges</ToolLink>
        <button onClick={() => setReport(!report)}>
          {report ? "Hide weekly report" : "View weekly report"}
        </button>
        {report && (
          <>
            <p style={{ whiteSpace: "pre-wrap" }}>{reportText}</p>
            <button
              onClick={() => download(reportText, "weekly-study-report.txt")}
            >
              Download weekly report
            </button>
          </>
        )}
      </div>
      {skills.length > 0 && (
        <div className="panel">
          <h2>Skill review</h2>
          <p className="sub">
            Your most recent answer for each item, ordered by accuracy.
          </p>
          {skills.map((s) => (
            <div key={s.name}>
              <div className="row spread">
                <Link href={activities[s.name] ?? "/review"} asChild>
                  <a>{s.name}</a>
                </Link>
                <span>
                  {s.correct} of {s.total}
                </span>
              </div>
              <progress max={s.total} value={s.correct} />
            </div>
          ))}
        </div>
      )}
      <div className="panel">
        <h2>Milestones</h2>
        <div className="grid">
          {milestones.map(([name, done, total]) => (
            <div className={done >= total ? "inset" : "panel"} key={name}>
              <strong>{name}</strong>
              <p>{done >= total ? "Achieved" : done + " / " + total}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
