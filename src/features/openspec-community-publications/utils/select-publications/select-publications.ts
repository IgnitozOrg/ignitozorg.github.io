import { isNewsTimestamp } from "../../services/open-spec-news/open-spec-news";

interface Publication {
  title: string;
  url: string;
  publishedAt: string;
  source: string;
  excerpt: string;
}

function toPublication(value: unknown): Publication | undefined {
  if (typeof value !== "object" || value === null) return;

  const { title, url, publishedAt, excerpt } = value as Record<string, unknown>;
  if (typeof title !== "string" || !title.trim() || !isNewsTimestamp(publishedAt)) return;
  if (typeof url !== "string") return;

  const href = url.trim();
  if (!/^https?:\/\/[^/\\\s]/i.test(href)) return;

  let source: string;
  try {
    source = new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return;
  }

  return {
    title: title.trim(),
    url: href,
    publishedAt,
    source,
    excerpt: typeof excerpt === "string" ? excerpt.trim() : "",
  };
}

export function selectPublications(items: unknown[]): Publication[] {
  return items
    .map(toPublication)
    .filter((publication) => publication !== undefined)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, 3);
}
