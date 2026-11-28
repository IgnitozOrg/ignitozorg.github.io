import { mount } from "@vue/test-utils";
import { afterEach, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import { useOpenSpecPublications } from "./use-open-spec-publications";

afterEach(() => vi.unstubAllGlobals());

it("cancels the pending request when the section is unmounted", () => {
  const fetcher = vi.fn<typeof fetch>().mockReturnValue(new Promise(() => undefined));
  vi.stubGlobal("fetch", fetcher);

  const wrapper = mount(
    defineComponent({
      setup() {
        useOpenSpecPublications();
        return () => h("div");
      },
    }),
  );
  const signal = fetcher.mock.calls[0]?.[1]?.signal;
  expect(signal?.aborted).toBe(false);

  wrapper.unmount();
  expect(signal?.aborted).toBe(true);
});
