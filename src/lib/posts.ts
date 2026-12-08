import { siteConfig } from "../site.config";

type CollectionGetter = typeof import("astro:content").getCollection;

export async function visiblePosts(getCollection: CollectionGetter) {
  const posts = await getCollection("blog", ({ data }) => {
    return siteConfig.showDrafts || !data.draft;
  });
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function publishedPostsOnly<T extends { data: { draft?: boolean; pubDate: Date } }>(
  posts: T[],
) {
  return posts
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function postPath(id: string) {
  const slug = id.replace(/\.(md|mdx)$/, "");
  return `/writing/${slug}`;
}


/** Frontmatter dates are calendar dates at midnight UTC. Format in UTC so the day matches the file. */
export function formatPostDate(date: Date, style: "short" | "long" = "short") {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: style === "long" ? "long" : "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
