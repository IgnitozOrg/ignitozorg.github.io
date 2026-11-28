import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import BaseButton from "./base-button.vue";

describe("BaseButton", () => {
  it("renders slot content", () => {
    const wrapper = mount(BaseButton, {
      props: { href: "https://example.com" },
      slots: { default: "Click me" },
    });
    expect(wrapper.text()).toContain("Click me");
  });

  it("sets the href attribute", () => {
    const wrapper = mount(BaseButton, {
      props: { href: "https://example.com" },
    });
    expect(wrapper.find("a").attributes("href")).toBe("https://example.com");
  });

  it("renders a native action button when no href is provided", async () => {
    const onClick = vi.fn();
    const wrapper = mount(BaseButton, {
      attrs: { onClick },
      slots: { default: "Reintentar" },
    });

    const button = wrapper.get("button");
    expect(button.attributes("type")).toBe("button");
    expect(button.text()).toBe("Reintentar");
    await button.trigger("click");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("uses accent variant by default", () => {
    const wrapper = mount(BaseButton, {
      props: { href: "#" },
    });
    expect(wrapper.find("a").classes()).toContain("btn--accent");
  });

  it("applies ghost variant when specified", () => {
    const wrapper = mount(BaseButton, {
      props: { href: "#", variant: "ghost" },
    });
    expect(wrapper.find("a").classes()).toContain("btn--ghost");
  });

  it("forwards target and rel attributes", () => {
    const wrapper = mount(BaseButton, {
      props: { href: "https://example.com", target: "_blank", rel: "noopener" },
    });
    const anchor = wrapper.find("a");
    expect(anchor.attributes("target")).toBe("_blank");
    expect(anchor.attributes("rel")).toBe("noopener");
  });
});
