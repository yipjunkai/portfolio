import { siteConfig } from "@/config";
import { routing, type Locale } from "@/i18n/routing";
import type { BlogPosting, Person, ProfilePage, WebSite, WithContext } from "schema-dts";
import { getPageUrl } from "./seo";
import { openGraphImage } from "./socialImages";

const PERSON_ID = `${siteConfig.url}/#person`;
const WEBSITE_ID = `${siteConfig.url}/#website`;
const PROFILE_URL = getPageUrl("/", routing.defaultLocale);

export function getProfilePageJsonLd({
  locale,
  name,
  jobTitle,
  description
}: {
  locale: Locale;
  name: string;
  jobTitle: string;
  description: string;
}): WithContext<ProfilePage> {
  const url = getPageUrl("/", locale);
  const person: Person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name,
    jobTitle,
    description,
    url: PROFILE_URL,
    email: `mailto:${siteConfig.email}`,
    image: new URL(openGraphImage.url, siteConfig.url).toString(),
    sameAs: [siteConfig.links.linkedin, siteConfig.links.github],
    knowsLanguage: [...routing.locales]
  };

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}#profile`,
    url,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: person
  };
}

export function getWebsiteJsonLd({
  locale,
  name,
  description
}: {
  locale: Locale;
  name: string;
  description: string;
}): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name,
    description,
    url: getPageUrl("/", locale),
    inLanguage: locale,
    author: { "@id": PERSON_ID }
  };
}

export function getBlogPostingJsonLd({
  slug,
  title,
  description,
  datePublished,
  dateModified,
  authorName
}: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  authorName: string;
}): WithContext<BlogPosting> {
  const locale = routing.defaultLocale;
  const url = getPageUrl({ pathname: "/blog/[slug]", params: { slug } }, locale);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    datePublished,
    ...(dateModified ? { dateModified } : {}),
    inLanguage: locale,
    author: { "@type": "Person", "@id": PERSON_ID, name: authorName, url: PROFILE_URL },
    publisher: { "@id": PERSON_ID }
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
