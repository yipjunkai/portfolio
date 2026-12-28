import { siteConfig } from "@/config";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { openGraphImage, twitterImage } from "./socialImages";
import type { Metadata } from "next";

/** A next-intl href: a bare pathname key, or an object form with params for dynamic routes. */
type Href = Parameters<typeof getPathname>[0]["href"];

function toOpenGraphLocale(locale: Locale) {
  return locale.replace("-", "_");
}

export function getTitleTemplate(siteName: string) {
  return `%s | ${siteName}`;
}

export function getTitleMetadata(siteName: string): Exclude<Metadata["title"], null | undefined> {
  return {
    template: getTitleTemplate(siteName),
    default: siteName
  };
}

function getFullTitle(siteName: string, title?: string) {
  return title ? getTitleTemplate(siteName).replace("%s", title) : siteName;
}

export function getPageUrl(href: Href, locale: Locale) {
  return new URL(getPathname({ href, locale }), siteConfig.url).toString();
}

export function getLanguageAlternates(href: Href) {
  const languages = routing.locales.reduce(
    (acc, locale) => {
      acc[locale] = getPageUrl(href, locale);
      return acc;
    },
    {} as Record<string, string>
  );

  languages["x-default"] = getPageUrl(href, routing.defaultLocale);

  return languages;
}

export function getPageMetadata({
  locale,
  pathname,
  siteName,
  description,
  title,
  localized = true
}: {
  locale: Locale;
  pathname: Href;
  siteName: string;
  description: string;
  title?: string;
  localized?: boolean;
}): Metadata {
  const canonical = getPageUrl(pathname, locale);
  const fullTitle = getFullTitle(siteName, title);

  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical,
      languages: localized ? getLanguageAlternates(pathname) : undefined
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName,
      locale: toOpenGraphLocale(locale),
      alternateLocale: localized ? routing.locales.filter(currentLocale => currentLocale !== locale).map(toOpenGraphLocale) : undefined,
      type: "website",
      images: [openGraphImage]
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [twitterImage]
    }
  };
}
