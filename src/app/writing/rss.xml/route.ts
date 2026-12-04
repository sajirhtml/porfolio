import { Feed } from "feed";
import { site } from "@content/site";
import { getAllPosts } from "@/lib/content/load";

export const dynamic = "force-static";

export function GET() {
  const feed = new Feed({
    title: `${site.name}: Writing`,
    description: site.tagline,
    id: `${site.url}/writing`,
    link: `${site.url}/writing`,
    language: "en",
    copyright: `© ${new Date().getFullYear()} ${site.name}`,
    author: { name: site.name, email: site.email, link: site.url },
  });
  for (const post of getAllPosts()) {
    const url = `${site.url}/writing/${post.slug}`;
    feed.addItem({ title: post.data.title, id: url, link: url, description: post.data.summary, date: post.data.date });
  }
  return new Response(feed.rss2(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
