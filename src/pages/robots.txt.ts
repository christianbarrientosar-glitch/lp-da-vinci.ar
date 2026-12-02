import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    "User-agent: *\n" +
      (import.meta.env.PUBLIC_INDEXABLE === "true"
        ? "Allow: /"
        : "Disallow: /") +
      "\n" +
      (site ? "Sitemap: " + new URL("/sitemap-index.xml", site) + "\n" : ""),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
