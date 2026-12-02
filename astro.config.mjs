import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { existsSync } from "node:fs";
for (const file of [".env.local", ".env"])
  if (existsSync(file)) process.loadEnvFile(file);
const site = process.env.PUBLIC_SITE_URL;
if (!site)
  console.warn(
    "Dominio pendiente. Se omiten canonical y sitemap hasta configurar PUBLIC_SITE_URL.",
  );
export default defineConfig({
  output: "static",
  site,
  integrations: site ? [sitemap()] : [],
  devToolbar: { enabled: false },
});
