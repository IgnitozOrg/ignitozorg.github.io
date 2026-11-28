/// <reference types="vite/client" />

declare const __IGNITOZ_SERVICES_ORIGIN__: string;

interface ImportMetaEnv {
  readonly VITE_YOUTUBE_API_KEY?: string;
}

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent;
  export default component;
}
