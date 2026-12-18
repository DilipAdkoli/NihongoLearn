import { useState, useMemo } from "react";
import { useLocalSearchParams } from "expo-router";
import { Voice } from "./ui";
import { shuffled } from "./cards";
import { Code } from "./Account";
import {
  newCode,
  openRecord,
  saveRecord,
  removeRecord,
  type Snapshot,
} from "./vault";
import {
  addPost,
  addScore,
  groups,
  gameItems,
  parseRoom,
  makeGame,
  challengeLink,
  invite,
  type Game,
  type Group,
  type Room,
} from "./matches";

type Round = {
  game: Game;
  mode: "pass" | "link" | "online";
  opponent?: number;
};
function Play({
  round,
  close,
  post,
  pending,
  notice,
}: {
  round: Round;
  close: () => void;
  post: (score: number) => void;
  pending: boolean;
  notice: string;
}) {
  const [answers, record] = useState<string[]>([]),
    [second, handOver] = useState(false),
    [copied, copy] = useState("");
  const items = useMemo(
    () =>
      gameItems(round.game).map((q) => ({
        ...q,
        choices: shuffled(q.choices),
      })),
    [round],
  );
  const double = round.mode === "pass";
  const total = double ? 10 : 5;
  const i = answers.length % 5;
  const item = items[i];
  const score = (start: number) =>
    items.filter((q, n) => q.answer === answers[n + start]).length;
  const ours = score(0);
  if (double && answers.length === 5 && !second)
    return (
      <section className="panel">
        <h2>Pass the phone</h2>
        <p>
          Player two gets the same questions. Scores stay hidden until both
          players finish.
        </p>
        <button className="primary" onClick={() => handOver(true)}>
          Player two ready
        </button>
      </section>
    );
  if (answers.length === total) {
    const other = double ? score(5) : round.opponent;
    const url = challengeLink(round.game, ours);
    return (
      <div className="stack">
        <section className="panel">
          <h2>
            {other === undefined
              ? "Your score · " + ours + "/5"
              : ours === other
                ? "It’s a draw"
                : double
                  ? ours > other
                    ? "Player one wins"
                    : "Player two wins"
                  : ours > other
                    ? "You win"
                    : "Your friend wins"}
          </h2>
          {other !== undefined && (
            <p>
              {double ? "Player one" : "You"} · {ours}/5 ·{" "}
              {double ? "Player two" : "Friend"} · {other}/5
            </p>
          )}
          {round.mode === "online" && (
            <>
              <button
                className="primary"
                disabled={pending}
                onClick={() => post(ours)}
              >
                Post my score
              </button>
              {notice && <p role="status">{notice}</p>}
            </>
          )}
          {round.mode === "link" && (
            <>
              <label>
                Challenge link
                <input
                  readOnly
                  value={url}
                  onFocus={(e) => e.target.select()}
                />
              </label>
              <button
                className="primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    copy("Copied. Share the link with a friend.");
                  } catch {
                    copy("Select the link above to copy it.");
                  }
                }}
              >
                Copy challenge link
              </button>
              {copied && <small>{copied}</small>}
              <small>
                Includes just the question IDs and your score. Scores are for
                fun and can be edited.
              </small>
            </>
          )}
          <button onClick={close} disabled={pending}>
            Back to games
          </button>
        </section>
        {items.map((q, n) => (
          <section className="panel" key={q.id}>
            <h3 lang="ja">{q.stem}</h3>
            <p>{q.prompt}</p>
            <p>
              {double ? "Player one" : "Your answer"} · {answers[n]}
              {double && " · Player two · " + answers[5 + n]}
            </p>
            <strong>Answer · {q.answer}</strong>
            <p>{q.feedback}</p>
          </section>
        ))}
      </div>
    );
  }
  return (
    <section className="panel">
      <div className="row spread">
        <span>
          {double ? (second ? "Player two" : "Player one") : round.game.group} ·{" "}
          {i + 1} / 5
        </span>
        <button onClick={close}>End game</button>
      </div>
      <progress value={i} max={5} aria-label="Questions answered" />
      <h2 lang="ja">{item.stem}</h2>
      <p>{item.prompt}</p>
      {item.stem && !item.id.startsWith("exam:") && <Voice text={item.stem} />}
      <div className="choices" key={answers.length}>
        {item.choices.map((c) => (
          <button key={c} onClick={() => record([...answers, c])}>
            {c}
          </button>
        ))}
      </div>
    </section>
  );
}

export function Rooms() {
  const { duel, score } = useLocalSearchParams<{
    duel?: string;
    score?: string;
  }>();
  const shared = useMemo(() => invite(duel, score), [duel, score]);
  const [round, play] = useState<Round>(),
    [category, choose] = useState<Group>("Mixed");
  const [name, rename] = useState(""),
    [code, update] = useState(""),
    [snapshot, connect] = useState<Snapshot>(),
    [text, draft] = useState("");
  const [notice, say] = useState(""),
    [pending, busy] = useState(false),
    [show, toggle] = useState(false),
    [confirm, ask] = useState(false);
  const room = snapshot ? parseRoom(snapshot.content) : undefined;
  const ready = !!name.trim() && !pending;
  function fresh() {
    return makeGame(category, crypto.getRandomValues(new Uint32Array(1))[0]);
  }
  function leave() {
    connect(undefined);
    update("");
    toggle(false);
    ask(false);
    draft("");
    say("");
  }
  async function run(
    op: "create" | "join" | "post" | "score" | "delete",
    points = 0,
  ) {
    if (pending) return;
    busy(true);
    say("");
    try {
      if (op === "create") {
        const key = newCode("room");
        const value: Room = { game: fresh(), results: [], posts: [] };
        connect(await saveRecord("room", key, JSON.stringify(value), null));
        update(key);
        toggle(true);
        say("Room ready. Share the code privately.");
        return;
      }
      if (op === "delete" && snapshot) {
        await removeRecord("room", code, snapshot.version);
        leave();
        say("Room deleted.");
        return;
      }
      const key = code.trim();
      const current = await openRecord("room", key);
      const info = parseRoom(current.content);
      if (op === "join") {
        connect(current);
        update(key);
        say("Room up to date.");
        return;
      }
      if (op === "score" && info.game.ids.join() !== round?.game.ids.join())
        throw Error("The challenge changed. Rejoin the room.");
      const next =
        op === "post"
          ? addPost(info, name, text)
          : addScore(info, name, points);
      connect(
        await saveRecord("room", key, JSON.stringify(next), current.version),
      );
      if (op === "post") draft("");
      say(
        op === "post"
          ? "Message posted."
          : "Score saved. See the room leaderboard.",
      );
    } catch (e) {
      say(
        e instanceof Error ? e.message : "Couldn’t update the room. Try again.",
      );
    } finally {
      busy(false);
    }
  }
  if (round)
    return (
      <Play
        round={round}
        close={() => {
          play(undefined);
          say("");
        }}
        post={(n) => run("score", n)}
        pending={pending}
        notice={notice}
      />
    );
  return (
    <div className="stack">
      {shared ? (
        <section className="panel">
          <h2>Beat {shared.score} out of 5</h2>
          <button
            className="primary"
            onClick={() =>
              play({ game: shared.game, mode: "link", opponent: shared.score })
            }
          >
            Accept challenge
          </button>
        </section>
      ) : (
        duel && (
          <p role="alert">
            This challenge link is invalid or outdated. Start a fresh game.
          </p>
        )
      )}
      {!room ? (
        <>
          <section className="panel">
            <h2>Five questions with friends</h2>
            <p>
              Pass one phone between two players, or play first and send a
              challenge link. Game scores stay separate from personal study
              progress.
            </p>
            <label>
              Quiz topic
              <select
                value={category}
                onChange={(e) => choose(e.target.value as Group)}
              >
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <div className="row">
              <button
                className="primary"
                onClick={() => play({ game: fresh(), mode: "pass" })}
              >
                Pass and play
              </button>
              <button onClick={() => play({ game: fresh(), mode: "link" })}>
                Play and share
              </button>
            </div>
          </section>
          <section className="panel">
            <h2>Invite-only study room</h2>
            <p>
              Compare best scores and leave study tips for up to 24 friends.
              Anyone with the room code can read, edit or delete it. Use a
              nickname and keep personal details out. Rooms expire after 30 days
              without updates.
            </p>
            <label>
              Nickname
              <input
                maxLength={24}
                value={name}
                onChange={(e) => rename(e.target.value)}
                placeholder="Choose a unique nickname"
              />
            </label>
            <button
              disabled={!ready}
              className="primary"
              onClick={() => run("create")}
            >
              Create {category.toLowerCase()} room
            </button>
            <label>
              Invitation code
              <input
                type="password"
                maxLength={90}
                value={code}
                onChange={(e) => update(e.target.value)}
                placeholder="ROOM-…"
              />
            </label>
            <button
              disabled={!ready || !code.trim()}
              onClick={() => run("join")}
            >
              Join room
            </button>
          </section>
        </>
      ) : (
        <>
          <section className="panel">
            <div className="row spread">
              <h2>{room.game.group} room</h2>
              <button disabled={pending} onClick={leave}>
                Leave room
              </button>
            </div>
            <p>
              Playing as {name.trim()}. Keep your invitation code to rejoin.
              Nicknames and scores are based on trust.
            </p>
            <div className="row">
              <button
                className="primary"
                disabled={pending}
                onClick={() => {
                  say("");
                  play({ game: room.game, mode: "online" });
                }}
              >
                Play room quiz
              </button>
              <button disabled={pending} onClick={() => run("join")}>
                Refresh room
              </button>
              <button onClick={() => toggle(!show)}>
                {show ? "Hide invitation" : "Invite friends"}
              </button>
            </div>
            {show && <Code value={code} kind="Room" />}
          </section>
          <section className="panel">
            <h2>Leaderboard</h2>
            {room.results.length === 0 ? (
              <p>Play and post your first score.</p>
            ) : (
              room.results.map((p, i) => (
                <div className="row spread" key={i}>
                  <strong>
                    {i + 1} · {p.name}
                  </strong>
                  <span className="tag">{p.score}/5</span>
                </div>
              ))
            )}
          </section>
          <section className="panel">
            <h2>Study board</h2>
            <p>Refresh the room to see new scores and the last 40 messages.</p>
            {room.posts.map((p, i) => (
              <div key={i} className="inset">
                <strong>{p.name}</strong>
                <p>{p.body}</p>
              </div>
            ))}
            <label>
              Share a study tip
              <textarea
                value={text}
                maxLength={200}
                onChange={(e) => draft(e.target.value)}
              />
            </label>
            <button
              disabled={!text.trim() || pending}
              onClick={() => run("post")}
            >
              Post message
            </button>
            {confirm ? (
              <div className="row">
                <button disabled={pending} onClick={() => run("delete")}>
                  Delete for everyone
                </button>
                <button onClick={() => ask(false)}>Cancel</button>
              </div>
            ) : (
              <button onClick={() => ask(true)}>Delete room</button>
            )}
          </section>
        </>
      )}
      {pending && <p role="status">Connecting…</p>}
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}
