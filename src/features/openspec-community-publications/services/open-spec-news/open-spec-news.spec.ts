import { afterEach, describe, expect, it, vi } from "vitest";
import { getOpenSpecNews } from "./open-spec-news";

const signal = new AbortController().signal;
const payload = {
  items: [{ title: "OpenSpec" }],
  fetchedAt: "2026-11-12T01:00:00.000Z",
  stale: true,
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getOpenSpecNews", () => {
  it("requests OpenSpec news through the local proxy without credentials", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(payload));
    vi.stubGlobal("fetch", fetcher);

    await expect(getOpenSpecNews(signal)).resolves.toEqual(payload);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith("/api/news?topic=openspec", {
      credentials: "omit",
      signal,
    });
  });

  it("requests the public endpoint directly in production", async () => {
    vi.stubEnv("DEV", false);
    const fetcher = vi.fn().mockResolvedValue(Response.json({ ...payload, items: [] }));
    vi.stubGlobal("fetch", fetcher);

    await expect(getOpenSpecNews(signal)).resolves.toMatchObject({ items: [] });
    expect(fetcher).toHaveBeenCalledExactlyOnceWith(
      "https://ignitoz-services-206126963043.us-central1.run.app/news?topic=openspec",
      { credentials: "omit", signal },
    );
  });

  it.each([
    null,
    { ...payload, items: {} },
    { ...payload, fetchedAt: "1" },
    { ...payload, stale: "true" },
  ])("rejects a malformed response envelope", async (malformed) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(malformed)));
    await expect(getOpenSpecNews(signal)).rejects.toThrow("OpenSpec news response was not valid.");
  });

  it.each([429, 503])("rejects HTTP %s", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(getOpenSpecNews(signal)).rejects.toThrow("OpenSpec news request failed.");
  });
});
