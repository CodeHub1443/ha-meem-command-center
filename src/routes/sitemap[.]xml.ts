import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

// TODO: replace with your project URL once a project name or custom domain is set.
const BASE_URL = "";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "hourly", priority: "1.0" },
          { path: "/orders", changefreq: "hourly", priority: "0.9" },
          { path: "/lines", changefreq: "hourly", priority: "0.9" },
          { path: "/twin", changefreq: "daily", priority: "0.8" },
          { path: "/execution", changefreq: "hourly", priority: "0.8" },
          { path: "/balancing", changefreq: "daily", priority: "0.8" },
          { path: "/bottlenecks", changefreq: "hourly", priority: "0.8" },
          { path: "/quality", changefreq: "daily", priority: "0.7" },
          { path: "/machines", changefreq: "daily", priority: "0.7" },
          { path: "/materials", changefreq: "daily", priority: "0.7" },
          { path: "/forecast", changefreq: "hourly", priority: "0.7" },
          { path: "/reports", changefreq: "daily", priority: "0.6" },
          { path: "/planner", changefreq: "weekly", priority: "0.6" },
          { path: "/settings", changefreq: "monthly", priority: "0.3" },
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
