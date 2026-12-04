import type { Metadata } from "next";
import { site } from "@content/site";
import { CopyEmail } from "@/components/site/CopyEmail";

export const metadata: Metadata = {
  title: "About",
  description: site.bioShort,
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-16 md:px-8">
      <p className="small-caps text-center">I · The Scholar</p>
      <h1 className="mt-4 text-center font-display text-6xl uppercase md:text-8xl">About</h1>
      <div className="mt-14 space-y-6 text-xl leading-relaxed">
        {site.bioLong.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <hr className="rule my-14" />
      <section>
        <h2 className="small-caps mb-5">Skills</h2>
        <ul className="flex flex-wrap gap-3">
          {site.skills.map((s) => (
            <li key={s} className="font-display text-2xl">
              {s}
              <span aria-hidden="true" className="ml-3 text-ink-soft">·</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-14">
        <h2 className="small-caps mb-5">Path</h2>
        <ol className="space-y-5">
          {site.timeline.map((t) => (
            <li key={`${t.year}-${t.title}`} className="grid grid-cols-[5rem_1fr] gap-4 border-t border-ink/30 pt-4">
              <span className="small-caps pt-1.5">{t.year}</span>
              <span>
                <span className="font-display text-2xl">{t.title}</span>
                <span className="block text-ink-soft">{t.place}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-16 text-center">
        <h2 className="small-caps mb-5">Write to me</h2>
        <CopyEmail email={site.email} />
      </section>
      <p className="mt-12 text-center">
        <a href={site.cvPath} className="small-caps inline-block rounded-full border border-ink px-6 py-3 hover:bg-ink hover:text-paper">
          Download CV
        </a>
      </p>
    </div>
  );
}
