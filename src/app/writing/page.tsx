import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, readingMinutes } from "@/lib/content/load";
import { formatDate, isoDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays and notes on software, research and craft.",
  alternates: { canonical: "/writing" },
};

export default function WritingIndex() {
  const posts = getAllPosts();
  return (
    <div className="mx-auto max-w-4xl px-5 pt-16 md:px-8">
      <p className="small-caps text-center">III · The Scrolls</p>
      <h1 className="mt-4 text-center font-display text-6xl uppercase md:text-8xl">Writing</h1>
      {posts.length === 0 ? (
        <p className="mt-16 text-center text-xl italic">First essay coming soon.</p>
      ) : (
        <div className="mt-16">
          {posts.map((p) => (
            <article key={p.slug} data-reveal className="group relative border-t border-ink py-8">
              <p className="small-caps text-ink-soft">
                <time dateTime={isoDate(p.data.date)}>{formatDate(p.data.date)}</time> ·{" "}
                {readingMinutes(p.body)} min read
              </p>
              <h2 className="mt-3 wrap-anywhere font-display text-3xl leading-tight md:text-4xl">
                <Link href={`/writing/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4 decoration-1">
                  {p.data.title}
                </Link>
              </h2>
              <p className="mt-3 max-w-2xl text-lg leading-relaxed">{p.data.summary}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
