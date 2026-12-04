import Link from "next/link";
import { scenes } from "@content/scenes";
import type { Entry } from "@/lib/content/load";
import type { PostData } from "@/lib/content/schema";
import { formatDate, isoDate } from "@/lib/dates";
import { StaticScene } from "../StaticScene";
import { SceneHeading } from "./SceneHeading";

export function WritingScrolls({ posts }: { posts: Entry<PostData>[] }) {
  const shown = posts.slice(0, 3);
  return (
    <section id="writing" data-scene="writing" aria-labelledby="writing-title" className="relative flex min-h-screen items-center overflow-hidden px-5 py-24">
      <StaticScene scene={scenes[3]} />
      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <SceneHeading id="writing-title" numeral="III" kicker="The Scrolls" title="Writing" />
        <div className="mt-12 bg-paper/90 px-6 py-2 md:px-10">
          {shown.length === 0 ? (
            <p className="py-8 text-center text-xl italic">First essay coming soon.</p>
          ) : (
            <ol>
              {shown.map((p) => (
                <li key={p.slug} className="border-b border-ink/40 py-6 last:border-b-0">
                  <time dateTime={isoDate(p.data.date)} className="small-caps text-ink-soft">
                    {formatDate(p.data.date)}
                  </time>
                  <h3 className="mt-2 wrap-anywhere font-display text-3xl">
                    <Link href={`/writing/${p.slug}`} className="hover:underline underline-offset-4 decoration-1">
                      {p.data.title}
                    </Link>
                  </h3>
                  <p className="mt-1 text-lg">{p.data.summary}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
        <p className="mt-10 text-center">
          <Link href="/writing" className="small-caps rounded-full border border-ink bg-paper px-5 py-2.5 hover:bg-ink hover:text-paper">
            All writing →
          </Link>
        </p>
      </div>
    </section>
  );
}
