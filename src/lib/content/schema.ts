import { z } from "zod";

export const WorkSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(1).max(200),
    year: z.number().int(),
    type: z.enum(["software", "research"]),
    stack: z.array(z.string()).default([]),
    links: z
      .object({
        github: z.url().optional(),
        live: z.url().optional(),
        pdf: z.string().optional(),
      })
      .default({}),
    cover: z.string().optional(),
    screenshots: z.array(z.object({ src: z.string(), alt: z.string().min(1) })).default([]),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    abstract: z.string().optional(),
    citation: z.string().optional(),
  })
  .refine((w) => w.type !== "research" || Boolean(w.abstract), {
    message: "research entries require an abstract",
    path: ["abstract"],
  });

export const PostSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  date: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  cover: z.string().optional(),
  draft: z.boolean().default(false),
});

export type WorkData = z.infer<typeof WorkSchema>;
export type PostData = z.infer<typeof PostSchema>;
