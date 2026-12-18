import { catalog } from "./catalog.ts";
export type ToolId = (typeof catalog)[number]["id"];
export const sections = {
  Study: [
    "guide",
    "path",
    "course",
    "sensei",
    "decks",
    "kanji",
    "words",
    "forms",
  ],
  "Read & speak": ["stories", "reader", "scan", "voice", "speak", "journal"],
  Practice: ["challenges", "rooms", "exam", "revision", "workshop"],
  "My progress": ["plan", "retention", "backup", "account", "offline"],
} as const satisfies Record<string, readonly ToolId[]>;
export const categories = Object.keys(sections) as (keyof typeof sections)[];
export function favoriteTools(favorites: readonly string[]) {
  return [...new Set(favorites)].flatMap((id) => {
    const match = catalog.find((t) => t.id === id);
    return match ? [match] : [];
  });
}
export function findTools(
  query: string,
  group: string,
  favorites: readonly string[],
) {
  const terms = query.normalize("NFKC").trim().toLowerCase().split(/\s+/);
  const chosen = group === "Favorites" ? favoriteTools(favorites) : catalog;
  return chosen.filter((t) => {
    const category = categories.find((name) =>
      (sections[name] as readonly ToolId[]).includes(t.id),
    );
    const text = [t.label, t.symbol, t.keywords, t.summary, category]
      .join(" ")
      .toLowerCase();
    return (
      (group === "All" || group === "Favorites" || category === group) &&
      terms.every((term) => text.includes(term))
    );
  });
}
export function toggleFavorite(prior: readonly string[], id: ToolId) {
  return prior.includes(id) ? prior.filter((x) => x !== id) : [id, ...prior];
}
