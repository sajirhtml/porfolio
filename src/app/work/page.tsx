import type { Metadata } from "next";
import { ProjectCard } from "@/components/work/ProjectCard";
import { getAllWork } from "@/lib/content/load";

export const metadata: Metadata = {
  title: "Work",
  description: "Software projects and research.",
  alternates: { canonical: "/work" },
};

export default function WorkIndex() {
  const work = getAllWork();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-16 md:px-8">
      <p className="small-caps text-center">II · The Works</p>
      <h1 className="mt-4 text-center font-display text-6xl uppercase md:text-8xl">Work</h1>
      <div className="relative mt-16">
        {work.map((p) => (
          <div key={p.slug} className="relative">
            <ProjectCard project={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
