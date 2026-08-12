export function formatDate(value?: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Deterministic emerald/gold gradient for portrait placeholders. */
export function avatarGradient(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 360;
  const hue = 140 + (hash % 60);
  return `linear-gradient(140deg, oklch(0.42 0.09 ${hue}), oklch(0.72 0.13 88))`;
}

export const PLACEHOLDER_COVER = "/images/story-ai.jpg";

export function readTime(minutes?: number | null) {
  return `${minutes ?? 4} min read`;
}