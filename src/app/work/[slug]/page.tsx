import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { StackTags } from "@/components/work/StackTags";
import { getAllWork, getWork } from "@/lib/content/load";
import { renderMdx } from "@/lib/content/mdx";
import { toRoman } from "@/lib/roman";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWork().map((w) => ({ slug: w.slug }));
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getWork(slug);
  if (!project) return {};
  return {
    title: project.data.title,
    description: project.data.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { title: project.data.title, description: project.data.summary, type: "website" },
  };
}

export default async function CaseStudy(props: PageProps<"/work/[slug]">) {
  const { slug } = await props.params;
  const project = getWork(slug);
  if (!project) notFound();
  const { data } = project;
  const body = await renderMdx(project.body);
  const links = [
    data.links.github && { href: data.links.github, label: "GitHub" },
    data.links.live && { href: data.links.live, label: "Live site" },
    data.links.pdf && { href: data.links.pdf, label: "PDF" },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <article className="mx-auto max-w-3xl px-5 pt-16 md:px-8">
      <header className="text-center">
        <p className="small-caps text-ink-soft">
          {toRoman(data.year)} · {data.type === "research" ? "Research" : "Software"}
        </p>
        <h1 className="mt-4 wrap-anywhere font-display text-5xl leading-[1.05] md:text-7xl">{data.title}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed">{data.summary}</p>
        <div className="mt-6 flex justify-center">
          <StackTags stack={data.stack} />
        </div>
        {links.length > 0 && (
          <section className="mt-8">
            <h2 className="sr-only">Links</h2>
            <ul className="flex flex-wrap justify-center gap-3">
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="small-caps inline-block rounded-full border border-ink px-4 py-2 hover:bg-ink hover:text-paper"
                    {...(/^https?:/.test(l.href) ? { rel: "noopener noreferrer" } : {})}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </header>

      <hr className="rule my-12" />

      {data.abstract && (
        <section className="mb-12">
          <h2 className="small-caps mb-3">Abstract</h2>
          <p className="text-xl italic leading-relaxed">{data.abstract}</p>
        </section>
      )}

      <div className="prose-academy">{body}</div>

      {data.screenshots.length > 0 && (
        <div className="mt-14 space-y-10">
          {data.screenshots.map((s) => (
            <figure key={s.src} data-reveal>
              <Image
                src={s.src}
                alt={s.alt}
                width={1600}
                height={1000}
                sizes="(min-width: 768px) 768px, 100vw"
                className="h-auto w-full border border-ink/30"
              />
              <figcaption className="small-caps mt-3 text-ink-soft">{s.alt}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {data.citation && (
        <section aria-label="Cite" className="mt-14 border border-ink p-6">
          <h2 className="small-caps mb-3">Cite</h2>
          <p className="font-mono text-sm leading-relaxed select-all">{data.citation}</p>
        </section>
      )}
    </article>
  );
}
