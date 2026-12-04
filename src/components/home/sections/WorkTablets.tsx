import Image from "next/image";
import Link from "next/link";
import { scenes } from "@content/scenes";
import type { Entry } from "@/lib/content/load";
import type { WorkData } from "@/lib/content/schema";
import { toRoman } from "@/lib/roman";
import { StaticScene } from "../StaticScene";
import { SceneHeading } from "./SceneHeading";

export function WorkTablets({ projects }: { projects: Entry<WorkData>[] }) {
  const shown = projects.slice(0, 4);
  return (
    <section id="work" data-scene="work" aria-labelledby="work-title" className="relative flex min-h-screen items-center overflow-hidden px-5 py-24">
      <StaticScene scene={scenes[2]} />
      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <SceneHeading id="work-title" numeral="II" kicker="The Works" title="Work" />
        {shown.length > 0 && (
          <ul className="mt-12 grid gap-6 sm:grid-cols-2">
            {shown.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/work/${p.slug}`}
                  data-tablet={p.slug}
                  className={`group block bg-paper ${p.data.cover ? "has-cover" : ""}`}
                >
                  <div className="relative aspect-[7/5] overflow-hidden border border-ink/40">
                    {p.data.cover && (
                      <Image src={p.data.cover} alt="" fill sizes="(min-width: 640px) 480px, 100vw" className="object-cover" />
                    )}
                    <div className="tablet-stipple absolute inset-0" aria-hidden="true" />
                  </div>
                  <div className="pt-4">
                    <p className="small-caps text-ink-soft">
                      {toRoman(p.data.year)} · {p.data.type}
                    </p>
                    <h3 className="mt-1 wrap-anywhere font-display text-3xl group-hover:underline underline-offset-4 decoration-1">{p.data.title}</h3>
                    <p className="mt-2 text-lg leading-snug">{p.data.summary}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-10 text-center">
          <Link href="/work" className="small-caps rounded-full border border-ink bg-paper px-5 py-2.5 hover:bg-ink hover:text-paper">
            All work →
          </Link>
        </p>
      </div>
    </section>
  );
}
