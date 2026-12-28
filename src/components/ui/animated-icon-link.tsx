"use client";

import * as React from "react";
import { cn } from "@/components/lib/utils";
import { Button } from "@/components/ui/button";
import { DialogAnchor } from "@/components/ui/dialog";
import type { AnimatedIconHandle } from "./use-icon-animation";

type AnimatedIcon = React.ForwardRefExoticComponent<{ size?: number; className?: string } & React.RefAttributes<AnimatedIconHandle>>;

interface AnimatedIconLinkProps extends React.ComponentPropsWithRef<"a">, Pick<React.ComponentProps<typeof Button>, "variant" | "size"> {
  icon: AnimatedIcon;
  iconSize?: number;
  label: string;
}

/** Hover-only animation avoids replaying when focus returns after a dialog or menu closes. */
export function AnimatedIconLink({
  icon: Icon,
  iconSize = 24,
  label,
  className,
  onMouseEnter,
  onMouseLeave,
  variant,
  size,
  ...props
}: AnimatedIconLinkProps) {
  const iconRef = React.useRef<AnimatedIconHandle>(null);

  return (
    <Button asChild variant={variant} size={size}>
      <DialogAnchor
        {...props}
        className={cn("*:z-10 [&_svg]:size-6!", className)}
        onMouseEnter={event => {
          iconRef.current?.startAnimation();
          onMouseEnter?.(event);
        }}
        onMouseLeave={event => {
          iconRef.current?.stopAnimation();
          onMouseLeave?.(event);
        }}
      >
        <Icon ref={iconRef} size={iconSize} />
        <span>{label}</span>
      </DialogAnchor>
    </Button>
  );
}
