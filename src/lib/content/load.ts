import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { z } from "zod";
import { PostSchema, WorkSchema, type PostData, type WorkData } from "./schema";

export interface Entry<T> {
  slug: string;
  data: T;
  body: string;
}

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentError";
  }
}

const CONTENT_ROOT = path.join(process.cwd(), "content");
const defaultIncludeDrafts = () => process.env.NODE_ENV !== "production";

export function loadCollection<T>(
  dir: string,
  schema: z.ZodType<T>,
  opts: { includeDrafts?: boolean } = {},
): Entry<T>[] {
  const includeDrafts = opts.includeDrafts ?? defaultIncludeDrafts();
  if (!fs.existsSync(dir)) return [];
  const entries: Entry<T>[] = [];
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort()) {
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const { data, content } = matter(raw);
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new ContentError(`${file}: ${z.prettifyError(parsed.error)}`);
    }
    if (!includeDrafts && (parsed.data as { draft?: boolean }).draft) continue;
    entries.push({ slug: file.replace(/\.mdx$/, ""), data: parsed.data, body: content });
  }
  return entries;
}

interface LoadOpts {
  root?: string;
  includeDrafts?: boolean;
}

export function getAllWork(opts: LoadOpts = {}): Entry<WorkData>[] {
  return loadCollection(path.join(opts.root ?? CONTENT_ROOT, "work"), WorkSchema).sort(
    (a, b) => a.data.order - b.data.order || b.data.year - a.data.year,
  );
}

export function getFeaturedWork(limit = 4, opts: LoadOpts = {}): Entry<WorkData>[] {
  return getAllWork(opts)
    .filter((w) => w.data.featured)
    .slice(0, limit);
}

export function getWork(slug: string, opts: LoadOpts = {}): Entry<WorkData> | undefined {
  return getAllWork(opts).find((w) => w.slug === slug);
}

export function getAllPosts(opts: LoadOpts = {}): Entry<PostData>[] {
  return loadCollection(path.join(opts.root ?? CONTENT_ROOT, "writing"), PostSchema, {
    includeDrafts: opts.includeDrafts,
  }).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getPost(slug: string, opts: LoadOpts = {}): Entry<PostData> | undefined {
  return getAllPosts(opts).find((p) => p.slug === slug);
}

export function readingMinutes(body: string): number {
  return Math.max(1, Math.ceil(readingTime(body).minutes));
}
