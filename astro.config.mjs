import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { siteUrl, siteConfig } from "./src/site.config.ts";

function cnameIntegration() {
  return {
    name: "write-cname",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const out = join(fileURLToPath(dir), "CNAME");
        writeFileSync(out, `${siteConfig.domain}\n`);
      },
    },
  };
}

export default defineConfig({
  site: siteUrl,
  trailingSlash: "never",
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        // Draft posts should not enter the public sitemap, even while
        // showDrafts is on for local review.
        const draftSlugs = [
          "how-i-think-about-ai",
          "building-an-agent-run-software-factory",
          "how-i-think-about-software",
        ];
        return !draftSlugs.some((slug) =>
          page.replace(/\/$/, "").endsWith(`/writing/${slug}`),
        );
      },
    }),
    cnameIntegration(),
  ],
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    },
  },
});
