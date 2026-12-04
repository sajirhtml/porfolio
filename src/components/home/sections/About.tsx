import Link from "next/link";
import { scenes } from "@content/scenes";
import type { SiteConfig } from "@content/site";
import { StaticScene } from "../StaticScene";
import { SceneHeading } from "./SceneHeading";

export function About({ site }: { site: SiteConfig }) {
  return (
    <section id="about" data-scene="about" aria-labelledby="about-title" className="relative flex min-h-screen items-center overflow-hidden px-5 py-24">
      <StaticScene scene={scenes[1]} />
      <div className="relative z-10 mx-auto max-w-xl rounded-sm bg-paper/85 p-6 text-center md:p-10">
        <SceneHeading id="about-title" numeral="I" kicker="The Scholar" title="About" />
        <p className="mt-8 text-xl leading-relaxed md:text-2xl">{site.bioShort}</p>
        <Link href="/about" className="small-caps mt-8 inline-block underline underline-offset-4">
          More about me →
        </Link>
      </div>
    </section>
  );
}
