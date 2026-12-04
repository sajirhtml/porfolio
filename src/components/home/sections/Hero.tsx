import { scenes } from "@content/scenes";
import type { SiteConfig } from "@content/site";
import { toRoman } from "@/lib/roman";
import { StaticScene } from "../StaticScene";

export function Hero({ site }: { site: SiteConfig }) {
  return (
    <section
      id="hero"
      data-scene="hero"
      aria-labelledby="hero-title"
      className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden px-5"
    >
      <StaticScene scene={scenes[0]} />
      <div className="halo relative z-10 mx-auto max-w-4xl text-center">
        <p className="small-caps">Portfolio · {toRoman(new Date().getFullYear())}</p>
        <h1 id="hero-title" className="mt-5 wrap-anywhere font-display text-6xl uppercase leading-[0.92] md:text-8xl lg:text-9xl">
          {site.name}
        </h1>
        <p className="small-caps mt-6 text-sm">{site.role}</p>
        <p className="mx-auto mt-4 max-w-xl text-xl italic leading-relaxed">{site.tagline}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a href={site.cvPath} className="small-caps rounded-full bg-ink px-5 py-2.5 text-paper hover:bg-ink-soft">
            Download CV
          </a>
          <a href="#contact" className="small-caps rounded-full border border-ink bg-paper px-5 py-2.5 hover:bg-ink hover:text-paper">
            Contact
          </a>
        </div>
      </div>
      <span aria-hidden="true" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 font-display text-2xl">
        ↓
      </span>
    </section>
  );
}
