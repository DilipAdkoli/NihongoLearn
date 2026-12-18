import { useState, useMemo } from "react";
import { useStudy } from "../study";
import { Quiz } from "./Challenges";
import { ToolLink } from "./ui";
import { personalSet, describeSet } from "./coaching";
import type { Exercise } from "./culture";

export function Coach({ ask }: { ask: (message: string) => void }) {
  const { data } = useStudy();
  const plan = useMemo(
    () => personalSet(data.attempts, Date.now()),
    [data.attempts],
  );
  const [round, play] = useState<Exercise[]>(),
    [repeat, move] = useState(0);
  if (round)
    return (
      <Quiz
        key={repeat}
        round={{ items: round, title: "Personal practice", prior: [] }}
        exitLabel="Back to coach"
        close={() => play(undefined)}
        repeat={(next) => {
          play(next);
          move(repeat + 1);
        }}
      />
    );
  return (
    <section className="panel">
      <h2>Five for you</h2>
      <p>
        Retry tricky questions, check what stuck after a break and meet
        something new. The order changes with your quiz history. You can do this
        offline.
      </p>
      {plan.map(({ item, reason }, i) => (
        <div key={item.id} className="row spread">
          <strong>
            {i + 1} · {item.skill}
          </strong>
          <span className="tag">{reason}</span>
        </div>
      ))}
      <button className="primary" onClick={() => play(plan.map((p) => p.item))}>
        Start personal practice
      </button>
      <button
        onClick={() =>
          ask(
            "Coach me on my next five items. Teach one short point, then quiz me without showing the key.\n" +
              describeSet(plan),
          )
        }
      >
        Prepare a tutor prompt
      </button>
      <small>
        Review the prompt before sending. It contains exercise text, answer keys
        and reasons for choosing the questions.
      </small>
      <div className="row">
        <ToolLink tool="course">Level course</ToolLink>
        <ToolLink tool="revision">Review mistakes</ToolLink>
        <ToolLink tool="retention">Memory report</ToolLink>
      </div>
    </section>
  );
}
