import type { Metadata } from "next";
import { AnimatedIconLink } from "@/components/ui/animated-icon-link";
import { siteConfig } from "@/config";
import { MapPinIcon } from "@heroicons/react/24/solid";
import { DownloadIcon } from "@/components/ui/download";
import { SendIcon } from "@/components/ui/send";
import { getTranslations } from "next-intl/server";
import { requireLocale } from "@/i18n/locale";
import { getPageMetadata } from "@/lib/seo";
import { JsonLd, getProfilePageJsonLd } from "@/lib/jsonLd";
import EmailMeDialog from "./_components/EmailMeDialog";
import ResumePDFDialog from "./_components/ResumePDFDialog";
import HomeEvidence from "./_components/HomeEvidence";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: requestedLocale } = await params;
  const locale = requireLocale(requestedLocale);
  const tMeta = await getTranslations("content.meta");

  return getPageMetadata({
    locale,
    pathname: "/",
    siteName: tMeta("siteName"),
    description: tMeta("siteDescription")
  });
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  const locale = requireLocale(requestedLocale);
  const t = await getTranslations("content.home");
  const tCommon = await getTranslations("common.home");
  const tMeta = await getTranslations("content.meta");
  const emailLink = { href: `mailto:${siteConfig.email}`, label: tCommon("emailMe"), icon: SendIcon };

  const profileJsonLd = getProfilePageJsonLd({
    locale,
    name: tMeta("siteName"),
    jobTitle: tMeta("jobTitle"),
    description: tMeta("siteDescription")
  });

  return (
    <>
      <JsonLd data={profileJsonLd} />
      <div className="space-y-8">
        <h1 className="md:font-bold">
          <span className="text-3xl md:text-5xl">{t("greeting")}</span>
          <br className="block md:hidden" />
          <span className="text-7xl font-bold md:text-5xl">{t("name")}</span>
        </h1>
        <h2 className="flex flex-row items-center gap-2 font-mono text-2xl">
          <MapPinIcon className="size-6 text-grad-1" />
          <span>{t("location")}</span>
        </h2>
        {t("aboutMe").trim() !== "" && <p className="text-pretty">{t("aboutMe")}</p>}
        <div className="flex flex-col gap-4 *:flex *:items-center *:gap-4 *:text-2xl lg:flex-row">
          <AnimatedIconLink {...emailLink} className="lg:hidden" />
          <EmailMeDialog>
            <AnimatedIconLink {...emailLink} className="max-lg:hidden" />
          </EmailMeDialog>
          <ResumePDFDialog>
            <AnimatedIconLink href={siteConfig.resume.url} variant="secondary" icon={DownloadIcon} label={tCommon("viewCv")} />
          </ResumePDFDialog>
        </div>
        <HomeEvidence />
      </div>
    </>
  );
}
