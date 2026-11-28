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

  it("keeps the link destination and accessible name in the ghost variant", () => {
    const wrapper = mount(BaseButton, {
      props: { href: "https://example.com", ariaLabel: "Ver canal", variant: "ghost" },
    });

    expect(wrapper.get('a[aria-label="Ver canal"]').attributes("href")).toBe("https://example.com");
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
