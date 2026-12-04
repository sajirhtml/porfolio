import Link from "next/link";
import { site } from "@content/site";
import { Monogram } from "./Monogram";

const left = [
  { href: "/work", label: "Work" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About" },
];

export function Nav() {
  return (
    // A full-width paper band, so the homepage's dot stage never runs behind the nav text.
    <header className="relative z-40 w-full bg-paper">
      <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center gap-2 px-5 py-3 sm:h-16 sm:flex-row sm:py-0 md:px-8">
        <Link
          href="/"
          aria-label={`${site.monogram}, home`}
          className="sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
        >
          <Monogram letters={site.monogram} />
        </Link>
        <nav aria-label="Primary" className="flex w-full items-center justify-between">
          <ul className="flex gap-5 md:gap-7">
            {left.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="small-caps hover:underline underline-offset-4">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex items-center gap-5 md:gap-7">
            <li>
              <a href={site.cvPath} className="small-caps hover:underline underline-offset-4">
                CV
              </a>
            </li>
            <li>
              <Link href="/#contact" className="small-caps rounded-full border border-ink px-3 py-1.5 hover:bg-ink hover:text-paper">
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
