interface OpenSpecNewsResponse {
  items: unknown[];
  fetchedAt: string;
  stale: boolean;
}

export function isNewsTimestamp(value: unknown): value is string {
  if (typeof value !== "string") return false;

  const date =
    /^((?:\d{4}|[+-]\d{6})-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(
      value,
    )?.[1];
  if (!date || !Number.isFinite(Date.parse(value))) return false;

  const calendarDate = new Date(date);
  return (
    Number.isFinite(calendarDate.getTime()) && calendarDate.toISOString().startsWith(`${date}T`)
  );
}

function isOpenSpecNewsResponse(value: unknown): value is OpenSpecNewsResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "items" in value &&
    Array.isArray(value.items) &&
    "fetchedAt" in value &&
    isNewsTimestamp(value.fetchedAt) &&
    "stale" in value &&
    typeof value.stale === "boolean"
  );
}

export async function getOpenSpecNews(signal: AbortSignal): Promise<OpenSpecNewsResponse> {
  const base = import.meta.env.DEV ? "/api" : __IGNITOZ_SERVICES_ORIGIN__;
  const response = await fetch(`${base}/news?topic=openspec`, {
    credentials: "omit",
    signal,
  });

  if (!response.ok) {
    throw new Error("OpenSpec news request failed.");
  }

  const payload: unknown = await response.json();
  if (!isOpenSpecNewsResponse(payload)) {
    throw new Error("OpenSpec news response was not valid.");
  }
  return payload;
}
