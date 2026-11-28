import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import OpenSpecPublicationsSection from "./open-spec-publications-section.vue";

const title = "OpenSpec en la comunidad";
const url = "https://www.dev.to/publicacion";
const publishedAt = "2026-11-06T00:00:00.000Z";
const fetchedAt = "2026-11-12T02:00:00.000Z";
const item = { title, url, publishedAt, excerpt: "Un artículo sobre OpenSpec." };
const payload = { items: [item], fetchedAt, stale: false };

enableAutoUnmount(afterEach);
afterEach(() => vi.unstubAllGlobals());

describe("OpenSpecPublicationsSection", () => {
  it("requests news on mount and shows the shared loading treatment", () => {
    const fetcher = vi.fn().mockReturnValue(new Promise<Response>(() => undefined));
    vi.stubGlobal("fetch", fetcher);

    const wrapper = mount(OpenSpecPublicationsSection);
    expect(fetcher).toHaveBeenCalledOnce();
    expect(wrapper.get('[role="status"]').text()).toBe("Cargando publicaciones de OpenSpec…");
    expect(wrapper.findAll(".loading-shimmer")).toHaveLength(3);
    expect(wrapper.find("time").exists()).toBe(false);
  });

  it.each([
    false,
    true,
  ])("renders the same article and original query date (stale=%s)", async (stale) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ...payload, stale })));

    const wrapper = mount(OpenSpecPublicationsSection);
    await flushPromises();
    expect(wrapper.get(".publications__consultation").text()).toBe("Última consulta: 12 nov 2026");
    expect(wrapper.get(".publications__consultation time").attributes("datetime")).toBe(fetchedAt);
    expect(wrapper.get("article h3").text()).toBe(title);
    expect(wrapper.get("article time").text()).toBe("6 nov 2026");
    expect(wrapper.get("article time").attributes("datetime")).toBe(publishedAt);
    expect(wrapper.get(".publications__source").text()).toBe("dev.to");
    expect(wrapper.get(".publications__excerpt").text()).toBe(item.excerpt);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);

    expect(wrapper.get(".publications__article-link").attributes()).toMatchObject({
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": `Leer artículo: ${title}`,
    });
  });

  it("keeps a linked article without an extract", async () => {
    const withoutExtract = { ...payload, items: [{ ...item, excerpt: " " }] };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(withoutExtract)));

    const wrapper = mount(OpenSpecPublicationsSection);
    await flushPromises();

    expect(wrapper.get(".publications__article-link").attributes("href")).toBe(url);
    expect(wrapper.find(".publications__excerpt").exists()).toBe(false);
  });

  it.each([
    { items: [] },
    { items: [{ ...item, url: "" }] },
  ])("shows the query date and empty state with no eligible items", async ({ items }) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ...payload, items })));

    const wrapper = mount(OpenSpecPublicationsSection);
    await flushPromises();

    expect(wrapper.get('[role="status"]').text()).toBe(
      "No hay publicaciones recientes de OpenSpec para mostrar.",
    );
    expect(wrapper.get(".publications__consultation time").attributes("datetime")).toBe(fetchedAt);
    expect(wrapper.find("article").exists()).toBe(false);
  });

  it("offers a retry and displays successful results after a failed request", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json(payload));
    vi.stubGlobal("fetch", fetcher);

    const wrapper = mount(OpenSpecPublicationsSection);
    await flushPromises();
    expect(wrapper.get('[role="status"]').text()).toBe(
      "No se pudieron cargar las publicaciones de OpenSpec.",
    );
    const retry = wrapper.get("button");
    expect(retry.text()).toBe("Reintentar");

    await retry.trigger("click");
    await flushPromises();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(wrapper.get("article h3").text()).toBe(title);
    expect(wrapper.find("button").exists()).toBe(false);
  });
});
