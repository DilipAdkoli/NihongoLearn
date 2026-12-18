import { useState, useEffect, useRef } from "react";
import { useLocalSearchParams } from "expo-router";
import { levels, sections, type Level, type Section } from "./examBank";
import {
  bank,
  longPaper,
  daysTo,
  evaluate,
  makePaper,
  paperItems,
  type Paper,
} from "./examScoring";
import { useStudy } from "../study";
import { uniqueId, useSpeech, useStored, download } from "./browser";
import { lastTries } from "./cards";
import { ToolLink } from "./ui";

export function Exams() {
  const { data, answer } = useStudy();
  const { band } = useLocalSearchParams<{ band?: string }>();
  const [level, setLevel] = useStored<Level>("level", "N5");
  const selected = levels.find((l) => l === band) ?? level;
  const [activeLevel, chooseLevel] = useState(selected);
  const [minutes, setMinutes] = useState(0);
  const [section, setSection] = useState<Section | "Mixed">("Mixed");
  const [examDate, saveDate, dateError] = useStored("examDate", "");
  const [paper, savePaper, saveError] = useStored<Paper | null>("paper", null);
  const [history, saveHistory, historyError] = useStored<Paper[]>("papers", []);
  const [report, setReport] = useState<Paper>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [time, setTime] = useState(Date.now);
  const lock = useRef(false);
  const voice = useSpeech();
  const latest = lastTries(data.attempts);
  const scope = Array.from(bank.values()).filter(
    (q) => q.level === activeLevel,
  );
  const mistakes = scope.filter((q) => latest.get(q.id)?.correct === false);
  const days = examDate ? daysTo(examDate, new Date()) : undefined;
  const remaining = paper?.deadline
    ? Math.max(0, Math.ceil((paper.deadline - time) / 1000))
    : null;
  useEffect(() => {
    if (!paper?.deadline) return;
    const clock = setInterval(() => setTime(Date.now()), 500);
    return () => clearInterval(clock);
  }, [paper?.deadline]);
  const expired = remaining === 0;
  async function finish(current: Paper) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setFailed("");
    voice.stop();
    const submitted = current.deadline
      ? Math.min(Date.now(), current.deadline)
      : Date.now();
    const final = { ...current, submitted };
    try {
      for (const { id } of current.items) {
        const q = bank.get(id)!;
        const response = current.selections[id];
        if (!response) continue;
        await answer({
          id: current.id + "-" + id,
          kanaId: id,
          answer: response,
          correct: q.answer === response,
          at: submitted,
          mode:
            q.section === "Listening" && !current.transcripts.includes(id)
              ? "listening"
              : "recognition",
        });
      }
      if (
        !saveHistory((old) =>
          [final, ...old.filter((h) => h.id !== final.id)].slice(0, 30),
        )
      )
        throw Error();
      if (!savePaper((old) => (old?.id === final.id ? null : old)))
        throw Error();
      setReport(final);
      setConfirm(false);
    } catch {
      setFailed(
        "Couldn’t finish saving. Your choices are kept for another try.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (paper && expired && !failed) void finish(paper);
  }, [expired, paper?.id]);
  function begin(name: string, ids: string[]) {
    const now = Date.now();
    if (!ids.length) return;
    if (savePaper(makePaper(uniqueId(), name, ids, minutes, now))) {
      setFailed("");
      setTime(now);
      setConfirm(false);
      setReport(undefined);
    }
  }
  const error = saveError || historyError || dateError || failed;
  if (paper) {
    const current = paper.items[paper.index];
    const q = bank.get(current.id)!;
    const aid = paper.transcripts.includes(q.id);
    function update(fields: Partial<Paper>) {
      if (!paper || busy || (paper.deadline && Date.now() >= paper.deadline))
        return;
      savePaper((old) => (old?.id === paper.id ? { ...old, ...fields } : old));
    }
    function move(index: number) {
      voice.stop();
      setConfirm(false);
      update({ index });
    }
    const unanswered =
      paper.items.length - Object.keys(paper.selections).length;
    return (
      <div className="stack">
        <div className="panel">
          <div className="row spread">
            <strong>{paper.name}</strong>
            <span className="tag" role="timer">
              {remaining === null
                ? "Untimed"
                : Math.floor(remaining / 60) +
                  ":" +
                  String(remaining % 60).padStart(2, "0")}
            </span>
          </div>
          <progress
            max={paper.items.length}
            value={paper.items.length - unanswered}
            aria-label="Answered questions"
          />
          {expired ? (
            <p>Time’s up. {busy ? "Saving results…" : ""}</p>
          ) : (
            <>
              <div className="row spread">
                <small>
                  Question {paper.index + 1} of {paper.items.length} · {q.level}{" "}
                  {q.section}
                </small>
                <button
                  disabled={busy}
                  aria-pressed={paper.flags.includes(q.id)}
                  onClick={() =>
                    update({
                      flags: paper.flags.includes(q.id)
                        ? paper.flags.filter((id) => id !== q.id)
                        : [...paper.flags, q.id],
                    })
                  }
                >
                  {paper.flags.includes(q.id) ? "Unflag" : "Flag for later"}
                </button>
              </div>
              {q.section === "Listening" && (
                <div className="row">
                  <button onClick={() => voice.speak(q.passage!)}>
                    Play audio
                  </button>
                  <button onClick={() => voice.speak(q.passage!, 0.7)}>
                    Slow
                  </button>
                  {voice.playing && (
                    <button onClick={voice.stop}>Stop audio</button>
                  )}
                  {!aid && (
                    <button
                      onClick={() =>
                        update({ transcripts: [...paper.transcripts, q.id] })
                      }
                    >
                      Use transcript
                    </button>
                  )}
                  {voice.error && <p role="alert">{voice.error}</p>}
                </div>
              )}
              {q.passage && (q.section === "Reading" || aid) && (
                <div className="inset jp" lang="ja">
                  {q.passage}
                </div>
              )}
              <h3>{q.prompt}</h3>
              <div className="choices">
                {current.options.map((option) => (
                  <button
                    disabled={busy}
                    key={option}
                    aria-pressed={paper.selections[q.id] === option}
                    onClick={() =>
                      update({
                        selections: { ...paper.selections, [q.id]: option },
                      })
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>
              <div className="row spread">
                <button
                  disabled={busy || !paper.index}
                  onClick={() => move(paper.index - 1)}
                >
                  Previous
                </button>
                {paper.index < paper.items.length - 1 ? (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => move(paper.index + 1)}
                  >
                    Next question
                  </button>
                ) : (
                  <button onClick={() => setConfirm(true)}>
                    Review answers
                  </button>
                )}
              </div>
            </>
          )}
          <div className="row">
            {paper.items.map(({ id }, i) => (
              <button
                key={id}
                disabled={busy || expired}
                aria-label={"Go to question " + (i + 1)}
                aria-pressed={i === paper.index}
                onClick={() => move(i)}
              >
                {i + 1}
                {paper.flags.includes(id)
                  ? " ⚑"
                  : paper.selections[id]
                    ? " ✓"
                    : ""}
              </button>
            ))}
          </div>
          <small>
            {unanswered} unanswered · {paper.flags.length} flagged · Choices
            saved on this browser
          </small>
          {error && <p role="alert">{error}</p>}
          {confirm || expired || failed ? (
            <>
              <p>Unanswered questions count as missed in this report.</p>
              <div className="row">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => finish(paper)}
                >
                  {busy ? "Saving…" : "Submit test"}
                </button>
                {!expired && (
                  <button disabled={busy} onClick={() => setConfirm(false)}>
                    Keep working
                  </button>
                )}
              </div>
            </>
          ) : (
            <button onClick={() => setConfirm(true)}>Finish test</button>
          )}
        </div>
      </div>
    );
  }
  if (report) {
    const { items, correct, missed, summary, recommended } = evaluate(report);
    const reportText = [
      "NihongoLearn · Unofficial practice report",
      report.name,
      new Date(report.submitted!).toLocaleString(),
      correct.length + " / " + items.length,
      ...summary.map((s) => s.section + " " + s.correct + "/" + s.total),
      "Transcripts used: " + report.transcripts.length,
      ...items.map((q) =>
        [
          q.passage,
          q.prompt,
          "Your answer: " + (report.selections[q.id] ?? "Skipped"),
          "Answer: " + q.answer,
          q.reason,
        ]
          .filter(Boolean)
          .join("\n"),
      ),
    ].join("\n\n");
    return (
      <section className="stack">
        <div className="panel">
          <span className="overline">{report.name} · Practice score</span>
          <h2>
            {correct.length} / {items.length} correct
          </h2>
          {summary.map((s) => (
            <div key={s.section}>
              <div className="row spread">
                <span>{s.section}</span>
                <strong>
                  {s.correct} / {s.total}
                </strong>
              </div>
              <progress max={s.total} value={s.correct} />
            </div>
          ))}
          {report.transcripts.length > 0 && (
            <p>
              Used a transcript on {report.transcripts.length} listening items.
            </p>
          )}
          {report.name === "Placement" && (
            <p>
              Suggested practice band · {recommended}. This uses the first band
              with a missed vocabulary or grammar question.
            </p>
          )}
          <div className="row">
            {!!missed.length && (
              <button
                className="primary"
                onClick={() =>
                  begin(
                    "Retry · " + recommended,
                    missed.map((q) => q.id),
                  )
                }
              >
                Retry missed ({missed.length})
              </button>
            )}
            <button
              onClick={() => {
                if (recommended) chooseLevel(recommended);
                setReport(undefined);
              }}
            >
              Back to tests
            </button>
            {recommended && (
              <ToolLink tool="path" params={{ band: recommended }}>
                Learn {recommended} patterns
              </ToolLink>
            )}
            <button
              onClick={() => download(reportText, "nihongo-practice.txt")}
            >
              Download report
            </button>
            <button onClick={() => window.print()}>Print</button>
          </div>
        </div>
        {[...missed, ...correct].map((q) => (
          <div className="panel" key={q.id}>
            <strong
              className={
                report.selections[q.id] === q.answer ? "positive" : "wrong"
              }
            >
              {q.level} · {q.section} ·{" "}
              {report.selections[q.id] === q.answer ? "Correct" : "Review"}
            </strong>
            {q.passage && (
              <span lang="ja" className="jp">
                {q.passage}
              </span>
            )}
            <h3>{q.prompt}</h3>
            <p>Your answer · {report.selections[q.id] ?? "Skipped"}</p>
            <p>
              <b>Answer · {q.answer}</b>
            </p>
            <p>{q.reason}</p>
            {q.passage && (
              <button onClick={() => voice.speak(q.passage!)}>
                Listen again
              </button>
            )}
          </div>
        ))}
      </section>
    );
  }
  const chosen = paperItems(activeLevel, section);
  const unresolved = scope.filter((q) => !latest.get(q.id)?.correct);
  return (
    <div className="stack">
      <div className="panel">
        <p>
          Choose a quick check or a longer practice paper. These unofficial
          tests explain each answer after submission. Scores are the number of
          correct answers. Listening uses your browser’s Japanese voice, with
          transcripts available.
        </p>
        <div className="row">
          {levels.map((l) => (
            <button
              key={l}
              aria-pressed={activeLevel === l}
              onClick={() => {
                chooseLevel(l);
                setLevel(l);
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="grid">
          <label>
            Section
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as typeof section)}
            >
              {["Mixed", ...sections].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Time limit
            <select
              value={minutes}
              onChange={(e) => setMinutes(+e.target.value)}
            >
              {[0, 3, 5, 10, 20, 30, 45, 60, 90, 120, 150].map((n) => (
                <option value={n} key={n}>
                  {n ? n + " minutes" : "Untimed"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="row">
          <button
            className="primary"
            onClick={() =>
              begin(
                activeLevel + " · " + section,
                paperItems(activeLevel, section),
              )
            }
          >
            Start {activeLevel} test ({chosen.length})
          </button>
          <button
            onClick={() =>
              begin("Placement", paperItems(activeLevel, "Placement"))
            }
          >
            Placement check (10)
          </button>
          {mistakes.length > 0 && (
            <button
              onClick={() =>
                begin(
                  activeLevel + " · Mistakes",
                  mistakes.map((q) => q.id),
                )
              }
            >
              Review mistakes ({mistakes.length})
            </button>
          )}
        </div>
        <div className="inset stack">
          <h3>Extended practice · {activeLevel}</h3>
          <p>
            Each paper has 22 vocabulary questions, 12 grammar gaps and four
            passages with two questions each. Both papers use all four skills
            and the time limit above.
          </p>
          <div className="row">
            {(["A", "B", "Both"] as const).map((form) => (
              <button
                key={form}
                onClick={() =>
                  begin(
                    activeLevel + " · Extended " + form,
                    longPaper(activeLevel, form),
                  )
                }
              >
                {form === "Both"
                  ? "Both papers (84)"
                  : "Paper " + form + " (42)"}
              </button>
            ))}
          </div>
          <small>
            Language items adapted from{" "}
            <a href="https://github.com/evanclan/OpenJLPT">OpenJLPT</a>,
            including EDRDG, Jonathan Waller and Tatoeba.{" "}
            <a href="/reference/openjlpt.txt">Sources</a> ·{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
          </small>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="panel">
        <h2>{activeLevel} study plan</h2>
        <ToolLink tool="guide" params={{ band: activeLevel }}>
          Study the {activeLevel} guide
        </ToolLink>
        <ToolLink tool="path" params={{ band: activeLevel }}>
          Learn {activeLevel} words and patterns
        </ToolLink>
        <label>
          Target date
          <input
            type="date"
            value={examDate}
            onChange={(e) => saveDate(e.target.value)}
          />
        </label>
        {days !== undefined && (
          <p>
            {days > 0
              ? days +
                " days left · " +
                (unresolved.length
                  ? "Aim for " +
                    Math.ceil(unresolved.length / days) +
                    " new or missed questions each day."
                  : "Try a timed mixed round.")
              : days === 0
                ? "Target day is today."
                : "Choose your next target date."}
          </p>
        )}
        {sections.map((s) => {
          const group = scope.filter((q) => q.section === s);
          const correct = group.filter((q) => latest.get(q.id)?.correct);
          return (
            <div className="row spread" key={s}>
              <span>
                {s} · {correct.length}/{group.length} correct
              </span>
              <button
                onClick={() =>
                  begin(
                    activeLevel + " · " + s,
                    group.map((q) => q.id),
                  )
                }
              >
                Practice {s.toLowerCase()}
              </button>
            </div>
          );
        })}
        <ToolLink tool="kanji" params={{ band: activeLevel.slice(1) }}>
          Study {activeLevel} kanji
        </ToolLink>
      </div>
      {!!history.length && (
        <div className="panel">
          <h2>Recent tests</h2>
          {history.slice(0, 10).map((h) => (
            <button key={h.id} onClick={() => setReport(h)}>
              {h.name} · {new Date(h.start).toLocaleDateString()} ·{" "}
              {evaluate(h).correct.length}/{h.items.length}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
