import { compileMDX } from "next-mdx-remote/rsc";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "@/components/mdx/components";
import { cobaltTheme } from "./cobalt-theme";

export async function renderMdx(source: string): Promise<React.ReactElement> {
  const { content } = await compileMDX({
    source,
    components: mdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [[rehypePrettyCode, { theme: cobaltTheme, keepBackground: true }]],
      },
    },
  });
  return content;
}
