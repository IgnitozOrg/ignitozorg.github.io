import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import vueDevTools from "vite-plugin-vue-devtools";

const ignitozServicesOrigin = "https://ignitoz-services-206126963043.us-central1.run.app";

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueJsx(), vueDevTools()],
  define: {
    __IGNITOZ_SERVICES_ORIGIN__: JSON.stringify(ignitozServicesOrigin),
  },
  server: {
    proxy: {
      "/api/news": {
        target: ignitozServicesOrigin,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
