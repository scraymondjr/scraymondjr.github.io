import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { displayName, siteConfig, siteUrl } from "../site.config";
import { postPath, publishedPostsOnly } from "../lib/posts";

export async function GET() {
  const all = await getCollection("blog");
  const posts = publishedPostsOnly(all);

  return rss({
    title: `${displayName} · Writing`,
    description: siteConfig.description,
    site: siteUrl,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: postPath(post.id),
    })),
    customData: `<language>en-us</language>`,
  });
}
