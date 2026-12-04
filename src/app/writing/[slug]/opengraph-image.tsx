import { getAllPosts, getPost } from "@/lib/content/load";
import { ogSize, renderOg } from "@/lib/og";

export const alt = "Essay";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderOg({ kicker: "Writing", title: getPost(slug)?.data.title ?? "Writing" });
}
