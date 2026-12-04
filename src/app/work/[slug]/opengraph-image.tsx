import { getAllWork, getWork } from "@/lib/content/load";
import { ogSize, renderOg } from "@/lib/og";

export const alt = "Project";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllWork().map((w) => ({ slug: w.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getWork(slug);
  return renderOg({ kicker: project?.data.type === "research" ? "Research" : "Work", title: project?.data.title ?? "Work" });
}
