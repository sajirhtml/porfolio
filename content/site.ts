export interface SiteConfig {
  name: string;
  role: string;
  tagline: string;
  monogram: string;
  url: string;
  bioShort: string;
  bioLong: string[];
  email: string;
  socials: { github?: string; linkedin?: string; x?: string };
  cvPath: string;
  skills: string[];
  timeline: { year: string; title: string; place: string }[];
}

// Placeholder identity: replace every value with your own.
export const site: SiteConfig = {
  name: "Your Name",
  role: "Software Engineer",
  tagline: "I build software that thinks clearly and ships carefully.",
  monogram: "YN",
  url: "https://example.com",
  bioShort:
    "I design and build software systems, from data-heavy backends to interfaces people enjoy using, and I write about what I learn along the way.",
  bioLong: [
    "I am a software engineer who cares about the whole arc of a product: the model of the problem, the code that solves it, and the experience of the person using it.",
    "Alongside engineering work I do research, mostly on how people and machines reason about information. This site collects both.",
  ],
  email: "hello@example.com",
  socials: {
    github: "https://github.com/yourname",
    linkedin: "https://www.linkedin.com/in/yourname",
  },
  cvPath: "/cv.pdf",
  skills: ["TypeScript", "React & Next.js", "Node.js", "Python", "PostgreSQL", "System design"],
  timeline: [
    { year: "2025", title: "Software Engineer", place: "Company Name" },
    { year: "2023", title: "Research Assistant", place: "University Lab" },
    { year: "2021", title: "B.Sc. Computer Science", place: "University Name" },
  ],
};
