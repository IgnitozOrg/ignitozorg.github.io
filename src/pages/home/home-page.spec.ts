import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { LatestVideosSection } from "../../features/latest-videos";
import OpenSpecPublicationsSection from "../../features/openspec-community-publications/components/open-spec-publications-section/open-spec-publications-section.vue";
import HomePage from "./home-page.vue";

describe("HomePage", () => {
  it("renders the landing message, YouTube actions and sections in order", () => {
    const wrapper = mount(HomePage, {
      global: {
        stubs: {
          LatestVideosSection: true,
          OpenSpecPublicationsSection: true,
        },
      },
    });

    expect(wrapper.get("h1").text()).toBe("IA, herramientas, código, modelos e innovación");
    expect(wrapper.get('a[aria-label="Suscríbete a Ignitoz en YouTube"]').attributes("href")).toBe(
      "https://www.youtube.com/@Ignitoz?sub_confirmation=1",
    );
    expect(wrapper.get('a[aria-label="Ver canal de Ignitoz en YouTube"]').attributes("href")).toBe(
      "https://www.youtube.com/@Ignitoz",
    );

    const videos = wrapper.getComponent(LatestVideosSection);
    const publications = wrapper.getComponent(OpenSpecPublicationsSection);
    expect(videos.element.nextElementSibling).toBe(publications.element);
  });
});
