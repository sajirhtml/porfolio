import { scenes } from "@content/scenes";
import type { SiteConfig } from "@content/site";
import { CopyEmail } from "@/components/site/CopyEmail";
import { StaticScene } from "../StaticScene";

const labels: Record<string, string> = { github: "GitHub", linkedin: "LinkedIn", x: "X" };

export function Contact({ site }: { site: SiteConfig }) {
  const socials = Object.entries(site.socials).filter(([, url]) => Boolean(url)) as [string, string][];
  return (
    <section
      id="contact"
      data-scene="contact"
      aria-labelledby="contact-title"
      className="relative flex min-h-screen items-end overflow-hidden px-5 pb-24 pt-[45vh]"
    >
      <StaticScene scene={scenes[4]} />
      <div className="relative z-10 mx-auto max-w-2xl bg-paper/90 px-6 py-10 text-center md:px-12">
        <p className="small-caps">IV · The Dome</p>
        <h2 id="contact-title" data-split className="mt-3 font-display text-5xl leading-none md:text-7xl">
          Let&apos;s build something
        </h2>
        <p className="mt-6 text-xl italic">Open to roles, collaborations and good problems.</p>
        <div className="mt-8">
          <CopyEmail email={site.email} />
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-6">
          {socials.map(([key, url]) => (
            <li key={key}>
              <a href={url} rel="me noopener" className="small-caps underline underline-offset-4">
                {labels[key] ?? key}
              </a>
            </li>
          ))}
          <li>
            <a href={site.cvPath} className="small-caps underline underline-offset-4">
              CV
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
