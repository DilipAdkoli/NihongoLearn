import { Link } from "expo-router";
import { useState } from "react";
import { useStored } from "./browser";
import {
  findTools,
  categories,
  toggleFavorite,
  type ToolId,
} from "./directory";
export function FavoriteButton({ id, label }: { id: ToolId; label: string }) {
  const [favorites, set, error] = useStored<string[]>("favorites", []);
  const pinned = favorites.includes(id);
  const action =
    (pinned ? "Remove from favorites" : "Add to favorites") + " · " + label;
  return (
    <>
      <button
        className="favorite-action"
        aria-pressed={pinned}
        aria-label={action}
        title={action}
        onClick={() => set((old) => toggleFavorite(old, id))}
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill={pinned ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m12 3 2.8 5.9 6.6.8-4.8 4.6 1.3 6.6-5.9-3.2-5.9 3.2 1.3-6.6-4.8-4.6 6.6-.8Z" />
        </svg>
      </button>
      {error && <small role="alert">{error}</small>}
    </>
  );
}
export function DirectoryView() {
  const [favorites] = useStored<string[]>("favorites", []);
  const [group, sort] = useState("All");
  const [query, search] = useState("");
  const visible = findTools(query, group, favorites);
  return (
    <>
      <Link href={{ pathname: "/studio", params: { tool: "guide" } }} asChild>
        <a className="guide-banner">
          <span>
            <strong>Japanese guide</strong>
            <br />
            Learn from zero through N5–N1 in short chapters.
          </span>
          <span aria-hidden="true">→</span>
        </a>
      </Link>
      <div className="row spread">
        <div className="grow">
          <input
            type="search"
            placeholder="Find a tool or skill…"
            aria-label="Find a tool"
            maxLength={100}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <select
          style={{ width: "auto", maxWidth: "100%" }}
          aria-label="Filter by activity"
          value={group}
          onChange={(e) => sort(e.target.value)}
        >
          {["All", "Favorites", ...categories].map((name) => (
            <option key={name} value={name}>
              {name === "All" ? "All activities" : name}
            </option>
          ))}
        </select>
      </div>
      <div className="row spread">
        <span role="status" className="sub">
          {visible.length} {visible.length === 1 ? "tool" : "tools"}
        </span>
        <button
          className="link"
          onClick={() => sort(group === "Favorites" ? "All" : "Favorites")}
        >
          {group === "Favorites"
            ? "All activities"
            : "Favorites (" + favorites.length + ")"}
        </button>
      </div>
      {!visible.length ? (
        <section className="panel">
          <h2>
            {group === "Favorites" && !favorites.length
              ? "Your favorite tools"
              : "No matching tools"}
          </h2>
          <p>
            {group === "Favorites" && !favorites.length
              ? "Select a star to add a tool to your study desk."
              : "Try a different term or search the lesson catalog."}
          </p>
          <div className="row">
            <button
              onClick={() => {
                search("");
                sort("All");
              }}
            >
              Show all tools
            </button>
            <Link href="/learn" asChild>
              <a>Search all lessons</a>
            </Link>
          </div>
        </section>
      ) : (
        <div className="tool-list">
          {visible.map((t) => (
            <article key={t.id} className="tool-box">
              <Link
                href={{ pathname: "/studio", params: { tool: t.id } }}
                asChild
              >
                <a className="panel tool" aria-label={t.label}>
                  <span className="seal" lang="ja">
                    {t.symbol}
                  </span>
                  <h2>{t.label}</h2>
                  <span className="sub">{t.summary}</span>
                </a>
              </Link>
              <FavoriteButton id={t.id} label={t.label} />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
