"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const GUTTER_POEMS = [
  [
    [
      "You have no enemies, you say?",
      "Alas! my friend, the boast is poor;",
      "He who has mingled in the fray",
      "Of duty, that the brave endure,",
      "Must have made foes! If you have none,",
      "Small is the work that you have done.",
      "You've hit no traitor on the hip,",
      "You've dashed no cup from perjured lip,",
      "You've never turned the wrong to right,",
      "You've been a coward in the fight.",
      "Charles Mackay"
    ],
    ["Ut enim ad minim", "veniam quis nostrud", "ex ea commodo"],
    ["Duis aute irure dolor", "in voluptate velit", "esse", "cillum dolore", "eu fugiat nulla pariatur"],
    ["Excepteur sint occaecat", "sunt in culpa"],
    ["Integer eget", "arcu non odio", "sed viverra tellus in hac", "habitasse platea"]
  ],
  [
    ["Amet aliquam", "id diam maecenas", "ultricies mi eget mauris"],
    ["Scelerisque purus semper", "eget duis at", "tellus", "at urna condimentum mattis", "pellentesque id"],
    ["Quis varius quam", "quisque id diam"],
    ["Eget magna fermentum", "iaculis eu non", "diam phasellus", "vestibulum lorem"],
    ["Nisi porta lorem mollis", "aliquam ut", "porttitor leo a diam", "sollicitudin tempor", "id eu nisl nunc"]
  ]
];
const LETTER_STEP = 7;
const LINE_STEP = 16;
const POEM_GAP = 3 * LINE_STEP;
const EDGE_INSET = 9;
const MIN_GUTTER = 48;
const MAX_FEATHER = 88;
const FRAME_INTERVAL = 32;
const HOVER_RADIUS = 140;
const RIPPLE_DURATION = 2000;
const RIPPLE_HALF_WIDTH = 96;
const WORD_PULSE_INTERVAL = 550;
const WORD_PULSE_DURATION = 2800;

interface Point {
  x: number;
  y: number;
}

interface Glyph extends Point {
  letter: string;
  opacity: number;
  word: number;
}

function wrapLine(line: string, columns: number) {
  const rows: string[] = [];
  let row = "";

  for (const word of line.toUpperCase().split(" ")) {
    const next = row ? `${row} ${word}` : word;
    if (row && next.length > columns) {
      rows.push(row);
      row = word;
    } else {
      row = next;
    }
  }

  rows.push(row);
  return rows;
}

function layoutGlyphs(width: number, height: number, left: number, right: number) {
  const glyphs: Glyph[] = [];
  let wordId = 0;

  for (const { start, end, alignRight, poems } of [
    { start: 0, end: left, alignRight: false, poems: GUTTER_POEMS[0] },
    { start: right, end: width, alignRight: true, poems: GUTTER_POEMS[1] }
  ]) {
    const columns = Math.floor((end - start - 2 * EDGE_INSET) / LETTER_STEP) + 1;
    let y = LINE_STEP;

    for (const poem of poems) {
      if (y > height) break;
      const rows = poem.flatMap(line => wrapLine(line, columns));

      for (const row of rows) {
        if (y > height) break;
        let x = alignRight ? end - EDGE_INSET - (row.length - 1) * LETTER_STEP : start + EDGE_INSET;
        for (const word of row.split(" ")) {
          for (let index = 0; index < word.length; index++) {
            const opacity = 0.07 + ((wordId + index) % 5) * 0.018;
            glyphs.push({ x, y, letter: word.charAt(index), opacity, word: wordId });
            x += LETTER_STEP;
          }
          wordId++;
          x += LETTER_STEP;
        }
        y += LINE_STEP;
      }
      y += POEM_GAP;
    }
  }

  return glyphs;
}

export default function GutterField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const shell = document.getElementById("portfolio-shell");
    const context = canvas?.getContext("2d");
    if (!canvas || !shell || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
    const font = `10px ${getComputedStyle(canvas).fontFamily}`;
    const dark = resolvedTheme === "dark";
    const ink = dark ? "#dae0ea" : "#374151";
    const baseOpacityScale = dark ? 1 : 1.25;
    const wordPulses = new Map<number, number>();
    let width = 0;
    let height = 0;
    let left = 0;
    let right = 0;
    let feather = 0;
    let glyphs: Glyph[] = [];
    let pointer: Point | undefined;
    let ripples: (Point & { start: number; reach: number })[] = [];
    let frame = 0;
    let lastDraw = -Infinity;
    let nextWordPulse = 0;

    function scheduleDraw() {
      if (frame === 0 && glyphs.length > 0) frame = requestAnimationFrame(draw);
    }

    function draw(now: number) {
      frame = 0;
      if (!context || glyphs.length === 0) return;

      const animate = motion.matches;
      if (animate && now - lastDraw < FRAME_INTERVAL) {
        scheduleDraw();
        return;
      }
      lastDraw = now;

      if (animate && now >= nextWordPulse) {
        nextWordPulse = now + WORD_PULSE_INTERVAL;
        for (const [word, start] of wordPulses) {
          if (now - start >= WORD_PULSE_DURATION) wordPulses.delete(word);
        }
        const candidate = glyphs[Math.floor(Math.random() * glyphs.length)];
        const distance = candidate.x < left ? left - candidate.x : candidate.x - right;
        if (distance >= feather / 2 && !wordPulses.has(candidate.word)) wordPulses.set(candidate.word, now);
      }

      ripples = ripples.filter(ripple => now - ripple.start < RIPPLE_DURATION);
      const rings = ripples.map(({ x, y, start, reach }) => {
        const progress = Math.max(0, (now - start) / RIPPLE_DURATION);
        return { x, y, radius: reach * progress, strength: 1 - progress };
      });

      context.clearRect(0, 0, width, height);
      context.save();
      context.beginPath();
      context.rect(0, 0, left, height);
      context.rect(right, 0, width - right, height);
      context.clip();
      context.font = font;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = ink;
      let bold = false;

      for (const glyph of glyphs) {
        let x = glyph.x;
        let y = glyph.y;
        let opacity = glyph.opacity * baseOpacityScale;

        if (animate) {
          const drift = now / 1700 + glyph.x / 140 + glyph.y / 95;
          x += Math.sin(drift) * 1.8;
          y += Math.cos(drift) * 1.2;
        }

        const pulseStart = wordPulses.get(glyph.word);
        const pulse = pulseStart === undefined ? 0 : Math.sin(Math.PI * Math.min(1, (now - pulseStart) / WORD_PULSE_DURATION));
        opacity *= 1 + pulse * 1.6;
        const highlight = pulse > 0.15;
        if (highlight !== bold) {
          bold = highlight;
          context.font = bold ? `700 ${font}` : font;
        }

        if (pointer) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          const glow = Math.max(0, 1 - distance / HOVER_RADIUS) ** 2;
          x += (dx / HOVER_RADIUS) * glow * 22;
          y += (dy / HOVER_RADIUS) * glow * 22;
          opacity += glow * 0.35;
        }

        let waveX = 0;
        let waveY = 0;
        let waveStrength = 0;
        for (const ring of rings) {
          const dx = glyph.x - ring.x;
          const dy = glyph.y - ring.y;
          const distance = Math.hypot(dx, dy);
          const wave = Math.max(0, 1 - Math.abs(distance - ring.radius) / RIPPLE_HALF_WIDTH) * ring.strength;
          const push = wave / Math.max(1, distance);
          waveX += dx * push;
          waveY += dy * push;
          waveStrength += wave;
        }
        // Overlapping waves share the same displacement and brightness limits as a single wave.
        const pushScale = 7 / Math.max(1, waveStrength);
        x += waveX * pushScale;
        y += waveY * pushScale;
        opacity += Math.min(1, waveStrength) * 0.42;

        const distanceToShell = glyph.x < left ? left - x : x - right;
        const edge = Math.min(1, Math.max(0, distanceToShell / feather));
        context.globalAlpha = Math.min(1, opacity * edge * edge * (3 - 2 * edge));
        context.fillText(glyph.letter, x, y);
      }

      context.restore();
      if (animate) scheduleDraw();
    }

    function resize() {
      if (!canvas || !shell || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ({ left, right } = shell.getBoundingClientRect());
      wordPulses.clear();
      lastDraw = -Infinity;
      nextWordPulse = performance.now() + WORD_PULSE_INTERVAL;

      const gutter = Math.min(left, width - right);
      if (gutter < MIN_GUTTER || height === 0) {
        canvas.width = canvas.height = 1;
        glyphs = [];
        pointer = undefined;
        ripples = [];
        return;
      }

      feather = Math.min(MAX_FEATHER, gutter * 0.8);
      const scale = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

      glyphs = layoutGlyphs(width, height, left, right);
      scheduleDraw();
    }

    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch" || glyphs.length === 0) return;
      pointer = { x: event.clientX, y: event.clientY };
      scheduleDraw();
    }

    function press(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch" || glyphs.length === 0 || event.button !== 0) return;
      const { clientX: x, clientY: y } = event;
      const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
      ripples.push({ x, y, start: performance.now(), reach });
      scheduleDraw();
    }

    function leave(event: PointerEvent) {
      if (event.relatedTarget) return;
      pointer = undefined;
      scheduleDraw();
    }

    function resetMotion() {
      pointer = undefined;
      ripples = [];
      wordPulses.clear();
      scheduleDraw();
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerout", leave);
    motion.addEventListener("change", resetMotion);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerout", leave);
      motion.removeEventListener("change", resetMotion);
    };
  }, [resolvedTheme]);

  return (
    <canvas ref={canvasRef} aria-hidden="true" width={1} height={1} className="pointer-events-none fixed inset-0 size-full font-mono" />
  );
}
