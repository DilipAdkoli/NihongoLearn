import { Link } from "expo-router";
import { useStudy } from "../study";
import { useStored } from "./browser";
import { favoriteTools } from "./directory";
export function HomeTools() {
  const { data } = useStudy();
  const [favorites] = useStored<string[]>("favorites", []);
  const pinned = favoriteTools(favorites);
  const shortcuts = pinned.length
    ? pinned.slice(0, 5)
    : favoriteTools(["guide", "course", "sensei", "rooms", "account"]);
  return (
    <nav
      aria-label="Study shortcuts"
      className="nl home-tools"
      data-dark={data.darkMode}
    >
      <Link href="/studio" asChild>
        <a>Study tools ›</a>
      </Link>
      {shortcuts.map((tool) => (
        <Link
          key={tool.id}
          href={{ pathname: "/studio", params: { tool: tool.id } }}
          asChild
        >
          <a>{tool.label} ›</a>
        </Link>
      ))}
    </nav>
  );
}
