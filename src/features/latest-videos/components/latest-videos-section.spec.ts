import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LatestVideosSection from "./latest-videos-section.vue";

const serviceMocks = vi.hoisted(() => ({
  getLatestVideos: vi.fn(),
}));

vi.mock("../services/youtube-videos", () => serviceMocks);

const videos = [
  {
    id: "video-1",
    title: "Ignitoz video one",
    thumbnailUrl: "https://img.youtube.com/video-1/maxres.jpg",
    publishedAt: "2026-04-17T10:00:00Z",
    url: "https://www.youtube.com/watch?v=video-1",
  },
  {
    id: "video-2",
    title: "Ignitoz video two",
    thumbnailUrl: "https://img.youtube.com/video-2/maxres.jpg",
    publishedAt: "2026-04-16T10:00:00Z",
    url: "https://www.youtube.com/watch?v=video-2",
  },
];
const channelVideosUrl = "https://www.youtube.com/@Ignitoz/videos";

describe("LatestVideosSection", () => {
  beforeEach(() => {
    serviceMocks.getLatestVideos.mockReset();
  });

  it("renders the loading state while videos are being requested", () => {
    serviceMocks.getLatestVideos.mockReturnValue(new Promise(() => undefined));

    const wrapper = mount(LatestVideosSection);

    expect(wrapper.get("h2").text()).toBe("Últimos videos");
    const loading = wrapper.get('[aria-label="Cargando videos recientes"]');
    expect(loading.element.childElementCount).toBe(4);
  });

  it("renders fetched thumbnails and links to the corresponding YouTube videos", async () => {
    serviceMocks.getLatestVideos.mockResolvedValue(videos);

    const wrapper = mount(LatestVideosSection);
    await flushPromises();

    expect(wrapper.findAll("a[href]").map((link) => link.attributes("href"))).toEqual([
      channelVideosUrl,
      ...videos.map(({ url }) => url),
    ]);
    for (const { title, url, thumbnailUrl } of videos) {
      const link = wrapper.get(`a[aria-label="Ver ${title} en YouTube"]`);
      expect(link.attributes()).toMatchObject({
        href: url,
        target: "_blank",
        rel: "noopener noreferrer",
      });
      expect(link.get(`img[alt="${title}"]`).attributes("src")).toBe(thumbnailUrl);
    }
  });

  it("renders an empty state without fake video links", async () => {
    serviceMocks.getLatestVideos.mockResolvedValue([]);

    const wrapper = mount(LatestVideosSection);
    await flushPromises();

    expect(wrapper.text()).toContain("Todavía no hay videos públicos recientes para mostrar.");
    expect(wrapper.findAll("a[href]").map((link) => link.attributes("href"))).toEqual([
      channelVideosUrl,
    ]);
    expect(wrapper.find('img[alt]:not([alt=""])').exists()).toBe(false);
  });

  it("renders an understandable error state without fake video links", async () => {
    serviceMocks.getLatestVideos.mockRejectedValue(new Error("YouTube API key is not configured."));

    const wrapper = mount(LatestVideosSection);
    await flushPromises();

    expect(wrapper.text()).toContain("No se pudieron cargar los últimos videos.");
    expect(wrapper.text()).toContain("YouTube API key is not configured.");
    expect(wrapper.findAll("a[href]").map((link) => link.attributes("href"))).toEqual([
      channelVideosUrl,
    ]);
    expect(wrapper.find('img[alt]:not([alt=""])').exists()).toBe(false);
  });
});
