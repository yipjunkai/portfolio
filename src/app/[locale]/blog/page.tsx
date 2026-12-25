import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { requireLocale } from "@/i18n/locale";
import { getPageMetadata } from "@/lib/seo";
import { formatPostDate, getAllPosts } from "@/lib/blog";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: requestedLocale } = await params;
  const locale = requireLocale(requestedLocale);
  const tMeta = await getTranslations("content.meta");
  const tPage = await getTranslations("content.meta.pages.blog");

  return getPageMetadata({
    locale,
    pathname: "/blog",
    siteName: tMeta("siteName"),
    title: tPage("title"),
    description: tPage("description")
  });
}

export default async function Blog({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  const locale = requireLocale(requestedLocale);
  const t = await getTranslations("common.blog");

  const posts = getAllPosts();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold">{t("title")}</h1>
        <figure lang="en" className="text-muted-foreground">
          <blockquote className="whitespace-pre-line italic">{t("subtitle")}</blockquote>
          <figcaption>{t("subtitleAttribution")}</figcaption>
        </figure>
      </header>

      {posts.length === 0 ? (
        <p className="border-t border-neutral-300 pt-5 text-muted-foreground dark:border-neutral-800">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-neutral-300 border-t border-neutral-300 dark:divide-neutral-800 dark:border-neutral-800">
          {posts.map(post => (
            <li key={post.slug} className="space-y-1 py-5">
              <h2 className="text-xl font-semibold text-balance">
                <Link href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }} className="underline-offset-4 hover:underline">
                  {post.title}
                </Link>
              </h2>
              <time dateTime={post.date} className="text-sm text-muted-foreground">
                {formatPostDate(post.date, locale)}
              </time>
              {post.description && <p className="text-pretty text-muted-foreground">{post.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
