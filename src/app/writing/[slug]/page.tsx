import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAllPosts, getPost, readingMinutes } from "@/lib/content/load";
import { renderMdx } from "@/lib/content/mdx";
import { formatDate, isoDate } from "@/lib/dates";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.data.title,
    description: post.data.summary,
    alternates: { canonical: `/writing/${slug}` },
    openGraph: { title: post.data.title, description: post.data.summary, type: "article" },
  };
}

export default async function Post(props: PageProps<"/writing/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  const body = await renderMdx(post.body);
  return (
    <article className="mx-auto max-w-3xl px-5 pt-16 md:px-8">
      <header className="text-center">
        <p className="small-caps text-ink-soft">
          <time dateTime={isoDate(post.data.date)}>{formatDate(post.data.date)}</time> ·{" "}
          {readingMinutes(post.body)} min read
        </p>
        <h1 className="mt-4 wrap-anywhere font-display text-5xl leading-[1.05] md:text-7xl">{post.data.title}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-xl italic leading-relaxed">{post.data.summary}</p>
      </header>
      {post.data.cover && (
        <Image
          src={post.data.cover}
          alt=""
          width={1600}
          height={900}
          priority
          sizes="(min-width: 768px) 768px, 100vw"
          className="mt-12 h-auto w-full"
        />
      )}
      <hr className="rule my-12" />
      <div className="prose-academy">{body}</div>
    </article>
  );
}
