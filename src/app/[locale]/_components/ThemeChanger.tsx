"use client";

import { cn } from "@/components/lib/utils";
import { MoonIcon, SunIcon } from "@heroicons/react/24/solid";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { type HTMLAttributes, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import styles from "./ThemeChanger.module.css";

let activeReveal: ViewTransition | undefined;

function clearReveal(root: HTMLElement) {
  root.removeAttribute("data-theme-reveal");
  root.querySelector("[data-theme-reveal-toggle]")?.removeAttribute("data-theme-reveal-toggle");
  root.style.removeProperty("--theme-reveal-x");
  root.style.removeProperty("--theme-reveal-y");
  root.style.removeProperty("--theme-reveal-radius");
  activeReveal = undefined;
}

export default function ThemeChanger({ className, style }: HTMLAttributes<HTMLDivElement>) {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("common");

  const [mounted, setMounted] = useState(false);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const slideRef = useRef<Animation | undefined>(undefined);

  useEffect(() => {
    // Wait for initial paint before enabling theme transitions.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setMounted(true);
      });
    });
  }, []);

  function changeTheme(theme: string, button: HTMLButtonElement) {
    const root = document.documentElement;
    if (activeReveal) {
      activeReveal.skipTransition();
      clearReveal(root);
    }

    if (theme === resolvedTheme || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      slideRef.current?.cancel();
      setTheme(theme);
      return;
    }

    function applyTheme() {
      const indicator = indicatorRef.current;
      const from = indicator ? getComputedStyle(indicator).clipPath : undefined;
      slideRef.current?.cancel();
      // The new snapshot needs the applied theme. The indicator animates independently of CSS theme transitions.
      flushSync(() => setTheme(theme));
      if (indicator && from !== undefined) {
        const to = getComputedStyle(indicator).clipPath;
        slideRef.current = indicator.animate([{ clipPath: from }, { clipPath: to }], {
          duration: 300,
          easing: "cubic-bezier(0.22, 0.61, 0.36, 1)"
        });
      }
    }

    if (!document.startViewTransition) {
      applyTheme();
      return;
    }

    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    root.setAttribute("data-theme-reveal", "");
    button.parentElement?.setAttribute("data-theme-reveal-toggle", "");
    root.style.setProperty("--theme-reveal-x", `${x}px`);
    root.style.setProperty("--theme-reveal-y", `${y}px`);
    root.style.setProperty("--theme-reveal-radius", `${radius}px`);

    const transition = document.startViewTransition(() => {
      if (activeReveal === transition) applyTheme();
    });
    activeReveal = transition;

    const finish = () => {
      if (activeReveal === transition) clearReveal(root);
    };
    void transition.finished.then(finish, finish);
  }

  const buttons = [
    {
      theme: "dark",
      themeName: t("aria.darkTheme"),
      icon: <MoonIcon className="size-8 md:size-7 lg:size-5" />
    },
    {
      theme: "light",
      themeName: t("aria.lightTheme"),
      icon: <SunIcon className="size-8 md:size-7 lg:size-5" />
    }
  ];

  return (
    <div
      className={cn(
        "relative flex w-min items-center gap-2 overflow-visible rounded-full bg-linear-to-r from-grad-1 to-grad-2 p-1 text-neutral-200 before:absolute before:-inset-1 before:z-0 before:animate-(--animate-gradient-rotate) before:rounded-full before:bg-[linear-gradient(to_right,var(--color-grad-1),var(--color-grad-1),var(--color-grad-3),var(--color-grad-3),var(--color-grad-1),var(--color-grad-1),var(--color-grad-3),var(--color-grad-3),var(--color-grad-1))] before:bg-size-[200%_100%] before:opacity-80 before:blur-md before:content-[''] motion-reduce:before:animate-none lg:gap-1 lg:before:animate-none lg:before:opacity-0",
        className
      )}
      style={style}
    >
      {buttons.map(button => (
        <button
          key={button.theme}
          onClick={event => changeTheme(button.theme, event.currentTarget)}
          className="z-20 rounded-full p-1 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none"
          aria-label={t("aria.changeTheme", { theme: button.themeName })}
        >
          {button.icon}
        </button>
      ))}

      <div
        ref={indicatorRef}
        aria-hidden="true"
        data-side={mounted && resolvedTheme === "light" ? "right" : "left"}
        className={cn(
          styles.indicator,
          "pointer-events-none absolute inset-0 z-30 flex items-center justify-between bg-white p-2 text-purple-600 transition-opacity duration-300 motion-reduce:transition-none",
          mounted ? "opacity-100" : "opacity-0"
        )}
      >
        {buttons.map(button => (
          <span key={button.theme}>{button.icon}</span>
        ))}
      </div>
    </div>
  );
}
