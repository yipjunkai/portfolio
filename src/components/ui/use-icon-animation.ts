import { useAnimation } from "motion/react";
import { type ForwardedRef, useEffect, useImperativeHandle, useRef } from "react";

export interface AnimatedIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

export function useIconAnimation(ref: ForwardedRef<AnimatedIconHandle>) {
  const controls = useAnimation();
  const motionPreference = useRef<MediaQueryList>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resetIfReduced = () => {
      if (preference.matches) {
        controls.stop();
        controls.set("normal");
      }
    };

    motionPreference.current = preference;
    resetIfReduced();
    preference.addEventListener("change", resetIfReduced);
    return () => {
      preference.removeEventListener("change", resetIfReduced);
      motionPreference.current = null;
    };
  }, [controls]);

  const startAnimation = () => {
    if (motionPreference.current?.matches === false) void controls.start("animate");
  };
  const stopAnimation = () => {
    if (motionPreference.current?.matches === false) void controls.start("normal");
  };

  useImperativeHandle(ref, () => ({ startAnimation, stopAnimation }));

  return { controls, startAnimation, stopAnimation };
}
