import { useState } from "react";
import { useTimer } from "./FocusBadge.web";
import { newFocus, togglePause, clock, calendar } from "./focus";
import { download } from "./browser";

export function FocusControls({ minutes }: { minutes: number }) {
  const { timer, set, error, left } = useTimer();
  const [duration, choose] = useState(0);
  const [time, pick] = useState("19:00");
  const [weekdays, limit] = useState(false);
  const [downloaded, done] = useState(false);
  const length = duration || minutes;
  return (
    <section className="panel">
      <h2>Focus timer</h2>
      {!timer ? (
        <>
          <label>
            Study length
            <select value={duration} onChange={(e) => choose(+e.target.value)}>
              <option value={0}>Use my plan ({minutes} minutes)</option>
              {[5, 10, 15, 20, 25, 30, 45, 60].map((n) => (
                <option key={n} value={n}>
                  {n} minutes
                </option>
              ))}
            </select>
          </label>
          <button
            className="primary"
            onClick={() => set(newFocus("study", length, Date.now()))}
          >
            Start focus timer
          </button>
          <small>
            Keep studying on other pages. Tap the countdown to return here.
          </small>
        </>
      ) : (
        <>
          <div className="row spread">
            <span className="overline">
              {timer.phase === "break" ? "Break" : "Study"} · {timer.minutes}{" "}
              min
            </span>
            {left ? (
              <strong className="bigjp" role="timer">
                {clock(left)}
              </strong>
            ) : (
              <strong role="status">
                {timer.phase === "study"
                  ? "Study session complete"
                  : "Break complete"}
              </strong>
            )}
          </div>
          <progress
            aria-label="Elapsed focus time"
            max={timer.minutes * 60000}
            value={timer.minutes * 60000 - left}
          />
          <div className="row">
            {left > 0 && (
              <button onClick={() => set(togglePause(timer, Date.now()))}>
                {timer.until ? "Pause timer" : "Resume timer"}
              </button>
            )}
            {timer.phase === "study" ? (
              <button onClick={() => set(newFocus("break", 5, Date.now()))}>
                Start 5-minute break
              </button>
            ) : (
              <button
                onClick={() => set(newFocus("study", length, Date.now()))}
              >
                Start study session
              </button>
            )}
            <button onClick={() => set(null)}>End timer</button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <details>
        <summary>Calendar reminder</summary>
        <div className="stack">
          <p>
            Make a recurring {minutes}-minute study event. You can import the
            file into your calendar and manage alerts there.
          </p>
          <label>
            Local start time
            <input
              type="time"
              value={time}
              onChange={(e) => {
                pick(e.target.value);
                done(false);
              }}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={weekdays}
              onChange={() => {
                limit(!weekdays);
                done(false);
              }}
            />{" "}
            Monday to Friday only
          </label>
          <button
            disabled={!time}
            onClick={() => {
              download(
                calendar(new Date(), time, minutes, weekdays),
                "nihongo-study.ics",
                "text/calendar",
              );
              done(true);
            }}
          >
            Download calendar file
          </button>
          {downloaded && (
            <p role="status">
              Import nihongo-study.ics once to add the event. Your calendar
              controls reminder permissions.
            </p>
          )}
        </div>
      </details>
    </section>
  );
}
