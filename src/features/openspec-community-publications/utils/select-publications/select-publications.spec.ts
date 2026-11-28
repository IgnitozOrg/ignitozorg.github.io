import { describe, expect, it } from "vitest";
import { selectPublications } from "./select-publications";

const publication = {
  title: "What is OpenSpec?",
  url: "https://www.news.example.com/openspec?view=full#intro",
  excerpt: " A guide to OpenSpec. ",
  publishedAt: "2026-11-06T00:00:00.000Z",
};

describe("selectPublications", () => {
  it("shows the three newest eligible items and preserves the response order for ties", () => {
    const items = [
      { ...publication, title: "Fourth", publishedAt: "2026-11-03T02:00:00Z" },
      { ...publication, title: "Third", publishedAt: "2026-11-04T07:00:00+05:00" },
      { ...publication, title: "Newest", publishedAt: "2026-11-04T02:00:01Z" },
      { ...publication, title: "Second", publishedAt: "2026-11-04T02:00:00Z" },
      { ...publication, title: " ", publishedAt: "2026-11-10T00:00:00Z" },
    ];
    const titles = selectPublications(items).map(({ title }) => title);

    expect(titles).toEqual(["Newest", "Third", "Second"]);
    expect(items[0]?.title).toBe("Fourth");
  });

  it("keeps a valid original URL, formats the source hostname and trims the extract", () => {
    expect(selectPublications([publication])).toEqual([
      {
        title: publication.title,
        url: publication.url,
        publishedAt: publication.publishedAt,
        source: "news.example.com",
        excerpt: "A guide to OpenSpec.",
      },
    ]);
  });

  it("keeps publications with an empty or missing extract", () => {
    const items = [
      { ...publication, excerpt: " " },
      { ...publication, url: "http://dev.to/openspec", excerpt: undefined },
    ];

    const selected = selectPublications(items);
    expect(selected).toHaveLength(2);
    expect(selected.map(({ excerpt, source }) => ({ excerpt, source }))).toEqual([
      { excerpt: "", source: "news.example.com" },
      { excerpt: "", source: "dev.to" },
    ]);
  });

  it.each([
    null,
    { ...publication, title: "" },
    { ...publication, publishedAt: "not a date" },
    { ...publication, publishedAt: "2026-13-06T00:00:00Z" },
    { ...publication, publishedAt: "2026-02-30T00:00:00Z" },
    { ...publication, publishedAt: "2026-11-06T00:00:00" },
    { ...publication, url: "" },
    { ...publication, url: "//example.com/path" },
    { ...publication, url: "https:example.com/path" },
    { ...publication, url: "https:///" },
    { ...publication, url: "javascript:void(0)" },
    { ...publication, url: "https://bad hostname.test/" },
  ])("ignores invalid publication data", (invalid) => {
    expect(selectPublications([invalid])).toEqual([]);
  });
});
