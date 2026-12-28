"use client";

import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
import EmailMeDialog from "./EmailMeDialog";
import { DialogAnchor } from "@/components/ui/dialog";
import ThemeChanger from "./ThemeChanger";
import LanguageChanger from "./LanguageChanger";
import { ExternalLinkIcon } from "lucide-react";
import type { Sections } from "./navSections";
import { useTranslations } from "next-intl";

export default function Sidebar(props: { sections: Sections[] }) {
  const pathname = usePathname();
  const t = useTranslations("common.nav");

  return (
    <nav className="hidden w-48 flex-col justify-between gap-20 overflow-y-auto border-r border-neutral-300 p-4 lg:flex dark:border-neutral-800">
      <div className="flex flex-col gap-4 pt-8">
        <Link href="/" className="-ml-2 flex cursor-pointer flex-row items-center gap-1 transition-opacity hover:opacity-80">
          <Image src="/logo.svg" alt={t("logoAlt")} className="size-8 md:size-12" width={32} height={32} />
          <span className="font-mono text-lg">{t("portfolio")}</span>
        </Link>
        {props.sections.map(section => (
          <div key={section.name} className="not-first:mt-4">
            <p className="text-xs font-bold text-neutral-600 uppercase dark:text-neutral-400">{section.name}</p>
            <div className="flex flex-col gap-2 py-2">
              {section.routes.map(route => {
                const opensEmailDialog = route.external && route.sidebarDialog === "email";
                const className = `group -ml-2 flex flex-row items-center justify-start gap-4 rounded-md p-2 capitalize transition-all duration-200 *:transition-all *:duration-200 hover:bg-gray-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:hover:bg-neutral-800 ${
                  !route.external && pathname === route.href ? "bg-gray-300 dark:bg-neutral-800" : ""
                }`;
                const children = (
                  <>
                    {route.icon}
                    <span className="text-neutral-800 dark:text-neutral-200 dark:group-hover:text-white">{route.name}</span>
                    {route.external && !opensEmailDialog && <ExternalLinkIcon className="ml-auto size-4" />}
                  </>
                );

                if (opensEmailDialog) {
                  return (
                    <EmailMeDialog key={route.name}>
                      <DialogAnchor href={route.href} className={className}>
                        {children}
                        <noscript className="ml-auto">
                          <ExternalLinkIcon className="size-4" aria-hidden="true" />
                        </noscript>
                      </DialogAnchor>
                    </EmailMeDialog>
                  );
                }

                return route.external ? (
                  <a key={route.name} href={route.href} className={className} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ) : (
                  <Link key={route.name} href={route.href} className={className}>
                    {children}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-row justify-between gap-2">
        <ThemeChanger />
        <LanguageChanger />
      </div>
    </nav>
  );
}
