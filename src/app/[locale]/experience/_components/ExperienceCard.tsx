import { Badge, type badgeVariants } from "@/components/ui/badge";
import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

interface CardProps {
  header: {
    left: string;
    leftShort?: string;
    leftUrl?: string;
    leftSuffix?: string;
    right?: ReactNode;
  };
  title: string;
  description?: string;
  descriptionClassName?: string;
  bulletPoints?: ReactNode[];
  mutedBullets?: boolean;
  techStack?: {
    name: string;
    section: "frontend" | "backend" | "database" | "service" | "language" | "other";
  }[];
  techSectionLabels?: Record<string, string>;
  backgroundGraphic?: ReactNode;
  children?: ReactNode;
}

export default function Card({
  header,
  title,
  description,
  descriptionClassName,
  bulletPoints = [],
  mutedBullets = false,
  techStack = [],
  techSectionLabels = {},
  backgroundGraphic,
  children
}: CardProps) {
  const heading = header.leftShort ? (
    <>
      <span aria-hidden="true" className="md:hidden">
        {header.leftShort}
      </span>
      <span className="sr-only md:not-sr-only">{header.left}</span>
    </>
  ) : (
    header.left
  );

  return (
    <article className="relative space-y-4 overflow-hidden lg:space-y-6">
      {backgroundGraphic}
      <div className="flex flex-col justify-between gap-2 font-mono text-lg md:flex-row md:items-center">
        <div className="flex flex-row items-center gap-2">
          <h3 className="truncate">
            {header.leftUrl ? (
              <a
                href={header.leftUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                {heading}
              </a>
            ) : (
              heading
            )}
          </h3>
          {header.leftSuffix && <span className="text-gray-600 dark:text-gray-400">{header.leftSuffix}</span>}
        </div>
        {header.right && <div className="pe-1 tracking-tighter italic">{header.right}</div>}
      </div>
      <h4 className="text-2xl font-bold">{title}</h4>
      {description && description.trim() !== "" && (
        <p className={`text-lg text-pretty whitespace-pre-wrap ${descriptionClassName ?? ""}`}>{description}</p>
      )}
      {bulletPoints.length > 0 && (
        <ul className={`list-inside list-disc ${mutedBullets ? "text-foreground/85 dark:text-foreground/80" : ""}`}>
          {bulletPoints
            .filter(point => typeof point !== "string" || point.trim() !== "")
            .map((point, index) => (
              <li key={typeof point === "string" ? point : index} className="text-pretty">
                {point}
              </li>
            ))}
        </ul>
      )}
      {children}
      {techStack.length > 0 &&
        (() => {
          const sectionOrder = ["language", "frontend", "backend", "database", "service", "other"] as const;
          const grouped = Object.groupBy(techStack, tech => tech.section);

          return (
            <div className="space-y-2">
              {sectionOrder
                .filter(section => grouped[section]?.length)
                .map(section => (
                  <div key={section} className="flex flex-wrap items-center gap-2 lg:gap-4">
                    <span className="w-24 shrink-0 text-sm font-semibold text-muted-foreground">{`${techSectionLabels[section]}:`}</span>
                    {grouped[section]!.map(tech => (
                      <Badge
                        key={tech.name}
                        variant={tech.section as VariantProps<typeof badgeVariants>["variant"]}
                        className="cursor-default"
                      >
                        {tech.name}
                      </Badge>
                    ))}
                  </div>
                ))}
            </div>
          );
        })()}
    </article>
  );
}
