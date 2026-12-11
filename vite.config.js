import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // .taste-skill holds the design checker's Chrome profiles; their .html files must not reload the dev page
  server: { watch: { ignored: ["**/.taste-skill/**"] } },
});
