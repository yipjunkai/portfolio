"use client";

import { Popover } from "radix-ui";
import { type PointerEvent, type ReactNode, useId, useRef, useState } from "react";
import styles from "./text-hover-card.module.css";

export default function TextHoverCard({ children, note }: { children: ReactNode; note: string }) {
  const [{ open, mode }, setCard] = useState<{ open: boolean; mode: "hover" | "activated" }>({
    open: false,
    mode: "activated"
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const noteId = useId();
  const triggerId = useId();

  function positionCard() {
    const card = cardRef.current;
    if (!card) return;
    const gap = 12;
    const { x, y } = pointer.current;
    const { offsetWidth: width, offsetHeight: height } = card;
    const maxLeft = window.innerWidth - width - gap;
    const maxTop = window.innerHeight - height - gap;
    const above = y - height - gap;
    const top = above >= gap ? above : y + gap;
    card.style.setProperty("--hover-card-left", `${Math.max(gap, Math.min(x - width / 2, maxLeft))}px`);
    card.style.setProperty("--hover-card-top", `${Math.max(gap, Math.min(top, maxTop))}px`);
  }

  function closeOnPointerLeave(event: PointerEvent) {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && (triggerRef.current?.contains(nextTarget) || cardRef.current?.contains(nextTarget))) {
      return;
    }
    setCard(current => (current.open && current.mode === "hover" ? { ...current, open: false } : current));
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={nextOpen => setCard(current => (nextOpen ? { open: true, mode: "activated" } : { ...current, open: false }))}
    >
      <Popover.Trigger
        ref={triggerRef}
        id={triggerId}
        className="cursor-pointer rounded-sm pb-0.5 text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        style={{
          background: "radial-gradient(circle at 1px 1px, currentColor 0.75px, transparent 1px) left bottom / 6px 2px repeat-x"
        }}
        aria-describedby={open ? noteId : undefined}
        onPointerEnter={event => {
          if (event.pointerType !== "mouse" || (open && mode === "activated")) return;
          pointer.current = { x: event.clientX, y: event.clientY };
          positionCard();
          setCard({ open: true, mode: "hover" });
        }}
        onPointerMove={event => {
          if (!open || mode !== "hover") return;
          pointer.current = { x: event.clientX, y: event.clientY };
          positionCard();
        }}
        onPointerLeave={closeOnPointerLeave}
        onClick={event => {
          if (!open || mode !== "hover") return;
          event.preventDefault();
          setCard({ open: true, mode: "activated" });
        }}
      >
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          ref={cardRef}
          side="top"
          sideOffset={12}
          collisionPadding={12}
          aria-labelledby={triggerId}
          aria-describedby={noteId}
          aria-hidden={!open}
          className={`z-50 w-72 max-w-[calc(100vw-24px)] rounded-[10px] border bg-popover p-3 text-sm text-popover-foreground shadow-md ease-out data-[state=closed]:pointer-events-none motion-safe:fade-in-0 motion-safe:fade-out-0 motion-safe:zoom-in-92 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:animation-duration-170 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:animation-duration-125 ${mode === "hover" ? styles.following : ""}`}
          onPointerLeave={closeOnPointerLeave}
          onOpenAutoFocus={event => {
            event.preventDefault();
            if (mode === "hover") positionCard();
          }}
          onCloseAutoFocus={event => event.preventDefault()}
        >
          <p id={noteId}>{note}</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
