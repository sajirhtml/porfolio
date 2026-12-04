import { site } from "@content/site";
import { Academy } from "@/components/home/Academy";
import { Preloader } from "@/components/home/Preloader";
import { About } from "@/components/home/sections/About";
import { Contact } from "@/components/home/sections/Contact";
import { Hero } from "@/components/home/sections/Hero";
import { WorkTablets } from "@/components/home/sections/WorkTablets";
import { WritingScrolls } from "@/components/home/sections/WritingScrolls";
import { getAllPosts, getFeaturedWork } from "@/lib/content/load";

function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    url: site.url,
    email: `mailto:${site.email}`,
    sameAs: Object.values(site.socials).filter(Boolean),
  };
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\u003c") }}
      />
      <Preloader monogram={site.monogram} />
      <Academy>
        <Hero site={site} />
        <About site={site} />
        <WorkTablets projects={getFeaturedWork()} />
        <WritingScrolls posts={getAllPosts()} />
        <Contact site={site} />
      </Academy>
    </>
  );
}
