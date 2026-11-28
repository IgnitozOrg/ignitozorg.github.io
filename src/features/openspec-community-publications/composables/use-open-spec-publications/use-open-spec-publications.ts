import { onMounted, onUnmounted, ref } from "vue";
import { getOpenSpecNews } from "../../services/open-spec-news/open-spec-news";
import { selectPublications } from "../../utils/select-publications/select-publications";

type PublicationsState =
  | { status: "loading" | "error" }
  | { status: "empty"; fetchedAt: string }
  | { status: "success"; fetchedAt: string; publications: ReturnType<typeof selectPublications> };

export function useOpenSpecPublications() {
  const state = ref<PublicationsState>({ status: "loading" });
  let pending: AbortController | undefined;

  async function load() {
    if (pending) return;

    const controller = new AbortController();
    pending = controller;
    state.value = { status: "loading" };
    try {
      const { fetchedAt, items } = await getOpenSpecNews(controller.signal);
      if (controller.signal.aborted) return;

      const publications = selectPublications(items);
      state.value = publications.length
        ? { status: "success", fetchedAt, publications }
        : { status: "empty", fetchedAt };
    } catch {
      if (!controller.signal.aborted) state.value = { status: "error" };
    } finally {
      pending = undefined;
    }
  }

  onMounted(() => {
    void load();
  });
  onUnmounted(() => pending?.abort());

  return { state, load };
}
