import { site } from "@content/site";
import { toRoman } from "@/lib/roman";

export function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => Boolean(url)) as [string, string][];
  const labels: Record<string, string> = { github: "GitHub", linkedin: "LinkedIn", x: "X" };
  return (
    <footer className="relative z-10 mx-auto mt-24 w-full bg-paper pt-2 max-w-7xl px-5 pb-10 md:px-8">
      <hr className="rule mb-6" />
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        <p className="small-caps">
          © {toRoman(new Date().getFullYear())} · {site.name}
        </p>
        <ul className="flex gap-6">
          {socials.map(([key, url]) => (
            <li key={key}>
              <a href={url} className="small-caps hover:underline underline-offset-4" rel="me noopener">
                {labels[key] ?? key}
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${site.email}`} className="small-caps hover:underline underline-offset-4">
              Email
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
