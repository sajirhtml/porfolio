import Link from "next/link";
import type { Entry } from "@/lib/content/load";
import type { WorkData } from "@/lib/content/schema";
import { toRoman } from "@/lib/roman";
import { StackTags } from "./StackTags";

export function ProjectCard({ project }: { project: Entry<WorkData> }) {
  const { data, slug } = project;
  return (
    <article data-reveal className="group grid gap-4 border-t border-ink py-8 md:grid-cols-[8rem_1fr_auto] md:gap-8">
      <p className="small-caps text-ink-soft">
        {toRoman(data.year)} · {data.type}
      </p>
      <div className="space-y-3">
        <h2 className="wrap-anywhere font-display text-3xl leading-tight md:text-4xl">
          <Link href={`/work/${slug}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4 decoration-1">
            {data.title}
          </Link>
        </h2>
        <p className="max-w-2xl text-lg leading-relaxed">{data.summary}</p>
        <StackTags stack={data.stack} />
      </div>
      <span aria-hidden="true" className="font-display text-3xl transition-transform group-hover:translate-x-1">
        →
      </span>
    </article>
  );
}
