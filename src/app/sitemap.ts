import type { MetadataRoute } from "next";
import type { StaticPathname } from "@/i18n/routing";
import { getLanguageAlternates, getPageUrl } from "@/lib/seo";
import { routing } from "@/i18n/routing";
import { getAllPosts } from "@/lib/blog";

const staticRoutes: StaticPathname[] = ["/", "/experience", "/projects", "/blog"];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = staticRoutes.flatMap(path => {
    const languages = getLanguageAlternates(path);
    return routing.locales.map(locale => ({
      url: languages[locale],
      alternates: { languages }
    }));
  });

  const postEntries = getAllPosts().map(post => {
    const href = { pathname: "/blog/[slug]" as const, params: { slug: post.slug } };
    return {
      url: getPageUrl(href, routing.defaultLocale),
      lastModified: new Date(post.updated ?? post.date)
    };
  });

  return [...staticEntries, ...postEntries];
}
