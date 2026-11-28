<script setup lang="ts">
import BaseButton from "@/components/base-button/base-button.vue";
import { useOpenSpecPublications } from "../../composables/use-open-spec-publications/use-open-spec-publications";

const { state, load } = useOpenSpecPublications();
const dateFormat = new Intl.DateTimeFormat("es-PE", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(timestamp: string): string {
  return dateFormat.format(new Date(timestamp)).replace(/\./g, "");
}
</script>

<template>
  <section class="publications" aria-labelledby="publications-heading">
    <header class="publications__header">
      <h2 class="publications__heading" id="publications-heading">Se habla de OpenSpec</h2>
      <p class="publications__description">Descubre lo que otros publican sobre OpenSpec.</p>
      <p v-if="'fetchedAt' in state" class="publications__consultation">
        Última consulta: <time :datetime="state.fetchedAt">{{ formatDate(state.fetchedAt) }}</time>
      </p>
    </header>

    <div v-if="state.status === 'loading'">
      <p class="publications__loading-status" role="status">Cargando publicaciones de OpenSpec…</p>
      <div class="publications__grid" aria-hidden="true">
        <div v-for="index in 3" :key="index" class="publications__skeleton loading-shimmer">
          <span class="publications__skeleton-source"></span>
          <span class="publications__skeleton-title"></span>
          <span class="publications__skeleton-extract"></span>
        </div>
      </div>
    </div>

    <div v-else-if="state.status === 'success'" class="publications__grid">
      <article
        v-for="(publication, index) in state.publications"
        :key="index"
        class="publications__article"
      >
        <div class="publications__metadata">
          <p class="publications__source">{{ publication.source }}</p>
          <time :datetime="publication.publishedAt">{{ formatDate(publication.publishedAt) }}</time>
        </div>
        <h3 class="publications__title">
          <a :href="publication.url" target="_blank" rel="noopener noreferrer">
            {{ publication.title }}
          </a>
        </h3>
        <p v-if="publication.excerpt" class="publications__excerpt">{{ publication.excerpt }}</p>
        <a
          class="publications__article-link"
          :href="publication.url"
          :aria-label="`Leer artículo: ${publication.title}`"
          target="_blank"
          rel="noopener noreferrer"
        >
          Leer artículo <span aria-hidden="true">↗</span>
        </a>
      </article>
    </div>

    <p v-else-if="state.status === 'empty'" class="publications__message" role="status">
      No hay publicaciones recientes de OpenSpec para mostrar.
    </p>

    <div v-else class="publications__message">
      <p role="status">No se pudieron cargar las publicaciones de OpenSpec.</p>
      <BaseButton variant="ghost" class="publications__retry" @click="load">Reintentar</BaseButton>
    </div>
  </section>
</template>

<style scoped src="./open-spec-publications-section.css"></style>
