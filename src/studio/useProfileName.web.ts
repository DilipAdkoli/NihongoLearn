import { useStored } from "./browser";
export function useProfileName() {
  const [settings] = useStored("profile", { name: "" });
  return settings.name.trim() || "Guest learner";
}
