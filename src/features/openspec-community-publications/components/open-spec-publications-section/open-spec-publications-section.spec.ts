import { enableAutoUnmount, flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import OpenSpecPublicationsSection from "./open-spec-publications-section.vue";

const title = "OpenSpec en la comunidad";
const url = "https://www.dev.to/publicacion";
const publishedAt = "2026-11-06T00:00:00.000Z";
const fetchedAt = "2026-11-12T02:00:00.000Z";
const item = { title, url, publishedAt, excerpt: "Un artículo sobre OpenSpec." };
const payload = { items: [item], fetchedAt, stale: false };
const readLink = `a[aria-label="Leer artículo: ${title}"]`;

enableAutoUnmount(afterEach);
afterEach(() => vi.unstubAllGlobals());

describe("OpenSpecPublicationsSection", () => {
  it("requests news on mount and shows a loading status with three decorative placeholders", () => {
    const fetcher = vi.fn().mockReturnValue(new Promise<Response>(() => undefined));
    vi.stubGlobal("fetch", fetcher);

    const wrapper = mount(OpenSpecPublicationsSection);
    expect(fetcher).toHaveBeenCalledOnce();
    expect(wrapper.get('[role="status"]').text()).toBe("Cargando publicaciones de OpenSpec…");
    expect(wrapper.get('[aria-hidden="true"]').element.childElementCount).toBe(3);
    expect(wrapper.find("time").exists()).toBe(false);
  });

  it.each([
    false,
    true,
  ])("renders the same article and original query date (stale=%s)", async (stale) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ...payload, stale })));

    const wrapper = mount(OpenSpecPublicationsSection);
    await flushPromises();

    const header = wrapper.get("header");
    const consultationDate = header.get("time");
    expect(header.text()).toContain("Última consulta: 12 nov 2026");
    expect(consultationDate.attributes("datetime")).toBe(fetchedAt);

    const article = wrapper.get("article");
    const publicationDate = article.get("time");
    expect(article.get("h3").text()).toBe(title);
    expect(publicationDate.text()).toBe("6 nov 2026");
    expect(publicationDate.attributes("datetime")).toBe(publishedAt);
    expect(article.text()).toContain("dev.to");
    expect(article.text()).toContain(item.excerpt);
    expect(wrapper.find('[role="status"]').exists()).toBe(false);

    expect(article.get(readLink).attributes()).toMatchObject({
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
    });
  });

  it("keeps a linked article without an extract", async () => {
    const withoutExtract = { ...payload, items: [{ ...item, excerpt: " " }] };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(withoutExtract)));

    const wrapper = mount(OpenSpecPublicationsSection);
    await flushPromises();

    const article = wrapper.get("article");
    expect(article.get(readLink).attributes("href")).toBe(url);
    expect(article.findAll("p").map((paragraph) => paragraph.text())).toEqual(["dev.to"]);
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
    expect(wrapper.get("header time").attributes("datetime")).toBe(fetchedAt);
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
