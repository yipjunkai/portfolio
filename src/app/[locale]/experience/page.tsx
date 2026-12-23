import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { requireLocale } from "@/i18n/locale";
import { getPageMetadata } from "@/lib/seo";
import ExperienceCard from "./_components/ExperienceCard";
import TextHoverCard from "@/components/ui/text-hover-card";
import SectionDivider from "./_components/SectionDivider";
import { DocumentTextIcon } from "@heroicons/react/24/solid";
import { Badge } from "@/components/ui/badge";
import TechPattern from "./_components/TechPattern";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: requestedLocale } = await params;
  const locale = requireLocale(requestedLocale);
  const tMeta = await getTranslations("content.meta");
  const tPage = await getTranslations("content.meta.pages.experience");

  return getPageMetadata({
    locale,
    pathname: "/experience",
    siteName: tMeta("siteName"),
    title: tPage("title"),
    description: tMeta("siteDescription")
  });
}

export default async function Experience({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: requestedLocale } = await params;
  const locale = requireLocale(requestedLocale);
  const t = await getTranslations("content.experience");
  const tUI = await getTranslations("common.experience");
  const tCommon = await getTranslations("common");
  const formatter = await getFormatter({ locale });

  const formattedDate = (date: Date) => {
    return formatter.dateTime(date, {
      month: "short",
      year: "numeric"
    });
  };

  const experiences: {
    company: string;
    companyShort?: string;
    companyUrl?: string;
    location: string;
    position: string;
    startDate: Date;
    endDate?: Date;
    techStack: {
      name: string;
      section: "frontend" | "backend" | "database" | "service" | "language" | "other";
    }[];
    description: string;
    descriptionClassName?: string;
    bulletPoints: ReactNode[];
    patternVariant: "books" | "circuit" | "storefront" | "nodes" | "shield";
  }[] = [
    {
      company: t("jobs.tetrix.company"),
      companyUrl: "https://www.tetrix.co",
      location: t("jobs.tetrix.location"),
      position: t("jobs.tetrix.position"),
      startDate: new Date(2026, 9, 1), // Oct 2026 (Month is 0-indexed)
      techStack: [],
      description: t("jobs.tetrix.description"),
      descriptionClassName: "max-w-[82ch]",
      bulletPoints: [],
      patternVariant: "books"
    },
    {
      company: t("jobs.kipo.company"),
      location: t("jobs.kipo.location"),
      position: t("jobs.kipo.position"),
      startDate: new Date(2025, 5, 1), // Jun 2025 (Month is 0-indexed)
      endDate: new Date(2026, 6, 1), // Jul 2026 (Month is 0-indexed)
      techStack: [
        { name: "Next.js", section: "frontend" },
        { name: "NestJS", section: "backend" },
        { name: "FastAPI", section: "backend" },
        { name: "Python", section: "language" },
        { name: "Typescript", section: "language" },
        { name: "PostgreSQL", section: "database" },
        { name: "MongoDB", section: "database" },
        { name: "Redis", section: "database" },
        {
          name: "OpenFGA",
          section: "backend"
        },
        { name: "AWS", section: "service" }
      ],
      description: t("jobs.kipo.description"),
      bulletPoints: [t("jobs.kipo.bullet1"), t("jobs.kipo.bullet2"), t("jobs.kipo.bullet3")],
      patternVariant: "circuit"
    },
    {
      company: t("jobs.dsbj.company"),
      companyUrl: "https://www.dsbj.com/",
      location: t("jobs.dsbj.location"),
      position: t("jobs.dsbj.position"),
      startDate: new Date(2024, 0, 1), // Jan 2024 (Month is 0-indexed)
      endDate: new Date(2024, 5, 1), // Jun 2024 (Month is 0-indexed)
      techStack: [
        { name: "Next.js", section: "frontend" },
        { name: "NestJS", section: "backend" },
        { name: "FastAPI", section: "backend" },
        { name: "Python", section: "language" },
        { name: "Typescript", section: "language" },
        { name: "PostgreSQL", section: "database" }
      ],
      description: t("jobs.dsbj.description"),
      bulletPoints: [
        t.rich("jobs.dsbj.bullet1", {
          note: phrase => <TextHoverCard note={t("jobs.dsbj.bullet1Note")}>{phrase}</TextHoverCard>
        }),
        t("jobs.dsbj.bullet2")
      ],
      patternVariant: "nodes"
    },
    {
      company: t("jobs.works.company"),
      location: t("jobs.works.location"),
      position: t("jobs.works.position"),
      startDate: new Date(2021, 1, 1), // Feb 2021
      endDate: new Date(2021, 5, 1), // Jun 2021 (Month is 0-indexed)
      techStack: [
        { name: "Flutter", section: "frontend" },
        { name: "Angular", section: "frontend" },
        { name: "Dart", section: "language" },
        { name: "Typescript", section: "language" },
        { name: "Firebase", section: "database" }
      ],
      description: t("jobs.works.description"),
      bulletPoints: [t("jobs.works.bullet1"), t("jobs.works.bullet2"), t("jobs.works.bullet3")],
      patternVariant: "storefront"
    },
    {
      company: t("jobs.cda.company"),
      companyShort: t("jobs.cda.companyShort"),
      location: t("jobs.cda.location"),
      position: t("jobs.cda.position"),
      startDate: new Date(2020, 0, 1), // Jan 2020 (Month is 0-indexed)
      endDate: new Date(2021, 1, 1), // Feb 2021 (Month is 0-indexed)
      techStack: [
        { name: "Dart", section: "language" },
        { name: "Flutter", section: "frontend" },
        { name: "Firebase", section: "database" }
      ],
      description: t("jobs.cda.description"),
      // No bullets: a description plus a single bullet says the same thing twice, and an
      // array of one empty string still renders an empty <ul>.
      bulletPoints: [],
      patternVariant: "shield"
    }
  ];

  const research = [
    {
      conference: t("research.ai4x.conference"),
      title: t("research.ai4x.title"),
      contribution: tUI("contributionLevel.firstAuthor"),
      description: t("research.ai4x.description"),
      abstract: t("research.ai4x.abstract"),
      topics: [t("research.ai4x.topic1"), t("research.ai4x.topic2")],
      link: "https://openreview.net/forum?id=tXJ2G0g9HM"
    }
  ];

  const education = [
    {
      school: t("education.ntu.school"),
      degree: t("education.ntu.degree"),
      description: t("education.ntu.description"),
      bulletPoints: [t("education.ntu.bullet1"), t("education.ntu.bullet2")]
    }
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold">{tUI("sections.experience")}</h1>
      <section aria-label={tUI("sections.experience")} className="space-y-12">
        {experiences.map(experience => (
          <ExperienceCard
            key={experience.company}
            header={{
              left: experience.company,
              leftShort: experience.companyShort,
              leftUrl: experience.companyUrl,
              leftSuffix: ` | ${experience.location}`,
              right: (
                <>
                  {formattedDate(experience.startDate)}
                  {" - "}
                  {experience.endDate ? formattedDate(experience.endDate) : tUI("labels.present")}
                </>
              )
            }}
            title={experience.position}
            description={experience.description}
            descriptionClassName={experience.descriptionClassName}
            bulletPoints={experience.bulletPoints}
            mutedBullets
            backgroundGraphic={<TechPattern variant={experience.patternVariant} />}
            techStack={experience.techStack}
            techSectionLabels={{
              language: tCommon("techSections.language"),
              frontend: tCommon("techSections.frontend"),
              backend: tCommon("techSections.backend"),
              database: tCommon("techSections.database"),
              service: tCommon("techSections.service"),
              other: tCommon("techSections.other")
            }}
          />
        ))}
      </section>
      <SectionDivider />
      <section aria-label={tUI("sections.research")} className="space-y-8">
        <h2 className="text-4xl font-bold">{tUI("sections.research")}</h2>
        <div className="space-y-12">
          {research.map(research => (
            <ExperienceCard
              key={research.conference}
              header={{
                left: research.conference,
                leftSuffix: ` | ${research.contribution}`
              }}
              title={research.title}
              description={research.description}
            >
              <p className="line-clamp-3 text-justify text-pretty whitespace-pre-wrap text-foreground/85 italic dark:text-foreground/80">
                <span className="mr-4 uppercase">{tUI("labels.abstract")}</span>
                <span>{research.abstract}</span>
              </p>
              {research.link.trim() !== "" && (
                <div className="flex flex-row items-center gap-2">
                  <span>{tUI("labels.availableAt")} </span>
                  <a
                    href={research.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-row items-center gap-1 text-blue-600 underline hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    aria-label={tUI("aria.linkToPaper")}
                  >
                    <DocumentTextIcon className="size-6" />
                    <span>{tUI("labels.paper")}</span>
                  </a>
                </div>
              )}
              <div className="flex flex-wrap gap-2 lg:gap-4">
                {research.topics.map(topic => (
                  <Badge key={topic} variant="default" className="cursor-default">
                    {topic}
                  </Badge>
                ))}
              </div>
            </ExperienceCard>
          ))}
        </div>
      </section>
      <SectionDivider />
      <section aria-label={tUI("sections.education")} className="space-y-8">
        <h2 className="text-4xl font-bold">{tUI("sections.education")}</h2>
        <div className="space-y-12">
          {education.map(education => (
            <ExperienceCard
              key={education.school}
              header={{
                left: education.school,
                right: <></>
              }}
              title={education.degree}
              description={education.description}
              bulletPoints={education.bulletPoints}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
