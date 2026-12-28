"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ThemeChanger from "./ThemeChanger";
import { Link } from "@/i18n/navigation";
import LanguageChanger from "./LanguageChanger";
import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Sections } from "./navSections";
import styles from "./MobileTopNav.module.css";

export default function MobileTopNav(props: { sections: Sections[] }) {
  const [isOpen, setIsOpen] = useState<boolean | null>(null);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const toggleRef = useRef<HTMLElement>(null);
  const t = useTranslations("common.nav");

  const flatRoutes = props.sections.flatMap(section => section.routes);

  useEffect(() => {
    setIsOpen(menuRef.current?.open ?? false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(width >= 64rem)");
    const menu = menuRef.current;
    if (!menu) return;
    if (desktop.matches) {
      menu.open = false;
      return;
    }

    const main = document.querySelector<HTMLElement>("#portfolio-shell > main");
    if (main) main.inert = true;

    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches && menu) menu.open = false;
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      if (main) main.inert = false;
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  function closeMenu() {
    if (menuRef.current) menuRef.current.open = false;
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <div className="relative">
      <nav
        inert={isOpen === true}
        className="flex w-full flex-row items-center justify-between border-b border-neutral-300 bg-gray-50 p-4 pl-6 lg:hidden dark:border-neutral-800 dark:bg-[#131313]"
      >
        <Link href="/" className="cursor-pointer transition-opacity hover:opacity-80">
          <Image src="/logo.svg" alt={t("logoAlt")} className="size-8 md:size-12" width={32} height={32} />
        </Link>

        <div className="flex flex-row gap-2 *:p-2">
          <div className="size-10 md:size-12"></div>
        </div>
      </nav>
      <details
        ref={menuRef}
        suppressHydrationWarning
        onToggle={event => {
          if (event.target === event.currentTarget) setIsOpen(event.currentTarget.open);
        }}
        onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open || event.defaultPrevented) return;
          event.preventDefault();
          closeMenu();
        }}
        className="group/menu absolute inset-x-0 top-0 z-40 motion-safe:details-content:transition-[content-visibility] motion-safe:details-content:transition-discrete motion-safe:details-content:duration-500 lg:hidden"
      >
        <summary
          ref={toggleRef}
          className="absolute top-4 right-4 z-50 flex size-10 cursor-pointer list-none items-center justify-center rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:size-12 [&::-webkit-details-marker]:hidden"
          aria-label={t("toggleMenu")}
        >
          <div className="space-y-2">
            <span className="block h-1 w-6 origin-center rounded-full bg-neutral-500 transition-transform ease-in-out group-open/menu:translate-y-1.5 group-open/menu:rotate-45 motion-reduce:transition-none md:w-8"></span>
            <span className="block h-1 w-4 origin-center rounded-full bg-linear-to-r from-grad-1 to-grad-2 transition-transform ease-in-out group-open/menu:w-6 group-open/menu:-translate-y-1.5 group-open/menu:-rotate-45 motion-reduce:transition-none md:w-6 md:group-open/menu:w-8"></span>
          </div>
        </summary>
        <nav
          aria-label={t("portfolio")}
          inert={isOpen === false}
          className={`${styles.panel} absolute inset-x-0 top-0 flex h-svh -translate-y-full flex-col gap-6 overflow-y-auto bg-background py-16 opacity-0 transition-all duration-500 *:mx-12 group-not-open/menu:pointer-events-none group-open/menu:translate-y-0 group-open/menu:opacity-100 motion-reduce:transition-none md:gap-8`}
          style={{
            transitionTimingFunction: "cubic-bezier(0.4, 0.1, 0.6, 1.0)"
          }}
        >
          {flatRoutes.map((route, index) => {
            const className = `${styles.item} flex flex-row items-center justify-between rounded-md text-4xl capitalize opacity-0 transition-all duration-150 ease-in group-open/menu:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none md:text-5xl`;
            const style = { animationDelay: `${400 + index * 100}ms` };
            const children = (
              <>
                <span>{route.name}</span>
                {route.external && <ExternalLinkIcon className="size-6" />}
              </>
            );

            return route.external ? (
              <a
                key={route.name}
                href={route.href}
                onClick={closeMenu}
                className={className}
                style={style}
                target={route.sidebarDialog === "email" ? undefined : "_blank"}
                rel={route.sidebarDialog === "email" ? undefined : "noopener noreferrer"}
              >
                {children}
              </a>
            ) : (
              <Link key={route.name} href={route.href} onClick={closeMenu} className={className} style={style}>
                {children}
              </Link>
            );
          })}
          <div className="mt-auto flex flex-row items-center justify-between">
            <ThemeChanger
              className={`${styles.item} opacity-0 transition-all duration-150 ease-in group-open/menu:opacity-100 motion-reduce:transition-none`}
              style={{
                animationDelay: `${400 + flatRoutes.length * 100}ms`
              }}
            />
            <LanguageChanger
              className={`${styles.item} opacity-0 transition-all duration-150 ease-in group-open/menu:opacity-100 motion-reduce:transition-none`}
              style={{
                animationDelay: `${400 + flatRoutes.length * 100}ms`
              }}
            />
          </div>
        </nav>
      </details>
    </div>
  );
}
