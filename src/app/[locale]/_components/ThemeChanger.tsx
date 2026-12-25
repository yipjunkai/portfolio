"use client";

import { cn } from "@/components/lib/utils";
import { MoonIcon, SunIcon } from "@heroicons/react/24/solid";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { type HTMLAttributes, useEffect, useState } from "react";
import { flushSync } from "react-dom";

let activeReveal: ViewTransition | undefined;

function clearReveal(root: HTMLElement) {
  root.removeAttribute("data-theme-reveal");
  root.style.removeProperty("--theme-reveal-x");
  root.style.removeProperty("--theme-reveal-y");
  root.style.removeProperty("--theme-reveal-radius");
  activeReveal = undefined;
}

export default function ThemeChanger({ className, style }: HTMLAttributes<HTMLDivElement>) {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("common");

  const [mounted, setMounted] = useState(false);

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

    if (theme === resolvedTheme || !document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(theme);
      return;
    }

    const bounds = button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    root.setAttribute("data-theme-reveal", "");
    root.style.setProperty("--theme-reveal-x", `${x}px`);
    root.style.setProperty("--theme-reveal-y", `${y}px`);
    root.style.setProperty("--theme-reveal-radius", `${radius}px`);

    const transition = document.startViewTransition(() => {
      if (activeReveal !== transition) return;
      // The new snapshot must capture the applied theme, not a pending React update.
      flushSync(() => setTheme(theme));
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
        "relative flex w-min items-center gap-2 overflow-visible rounded-full bg-linear-to-r from-grad-1 to-grad-2 p-1 text-neutral-200 before:absolute before:-inset-1 before:z-0 before:animate-[gradient-rotate_2s_ease-in-out_infinite] before:rounded-full before:bg-[linear-gradient(to_right,var(--color-grad-1),var(--color-grad-1),var(--color-grad-3),var(--color-grad-3),var(--color-grad-1),var(--color-grad-1),var(--color-grad-3),var(--color-grad-3),var(--color-grad-1))] before:bg-size-[200%_100%] before:opacity-80 before:blur-md before:content-[''] motion-reduce:before:animate-none lg:gap-1 lg:before:animate-none lg:before:opacity-0",
        className
      )}
      style={style}
    >
      {buttons.map(button => (
        <button
          key={button.theme}
          onClick={event => changeTheme(button.theme, event.currentTarget)}
          className={`z-20 rounded-full p-1 transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none ${mounted && resolvedTheme === button.theme ? "text-purple-600" : ""}`}
          aria-label={t("aria.changeTheme", { theme: button.themeName })}
        >
          {button.icon}
        </button>
      ))}

      <div
        className={cn(
          "absolute size-9 rounded-full bg-white transition-all duration-300 motion-reduce:transition-none md:size-8 lg:size-6",
          mounted ? "opacity-100" : "opacity-0",
          !mounted || resolvedTheme === "dark" ? "translate-x-0.5" : "translate-x-12.5 md:translate-x-11.5 lg:translate-x-8.5"
        )}
      />
    </div>
  );
}
