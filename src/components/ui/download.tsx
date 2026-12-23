"use client";

import { motion, type Variants } from "motion/react";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/components/lib/utils";
import { useIconAnimation, type AnimatedIconHandle } from "./use-icon-animation";

interface DownloadIconProps extends HTMLAttributes<HTMLDivElement> {
  size?: number;
}

const ARROW_VARIANTS: Variants = {
  normal: { y: 0 },
  animate: {
    y: 2,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 10,
      mass: 1
    }
  }
};

const DownloadIcon = forwardRef<AnimatedIconHandle, DownloadIconProps>(
  ({ onMouseEnter, onMouseLeave, className, size = 28, ...props }, ref) => {
    const { controls, startAnimation, stopAnimation } = useIconAnimation(ref);

    return (
      <div
        className={cn(className)}
        onMouseEnter={ref ? onMouseEnter : startAnimation}
        onMouseLeave={ref ? onMouseLeave : stopAnimation}
        {...props}
      >
        <svg
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <motion.g animate={controls} variants={ARROW_VARIANTS}>
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" x2="12" y1="15" y2="3" />
          </motion.g>
        </svg>
      </div>
    );
  }
);

DownloadIcon.displayName = "DownloadIcon";

export { DownloadIcon };
