import type { MDXComponents } from "mdx/types";

const isExternal = (href?: string) => Boolean(href && /^https?:\/\//.test(href));

export const mdxComponents: MDXComponents = {
  a: ({ href, children, ...rest }) => (
    <a href={href} {...rest} {...(isExternal(href) ? { rel: "noopener noreferrer", target: "_blank" } : {})}>
      {children}
    </a>
  ),
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
};
