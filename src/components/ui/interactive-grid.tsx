"use client";

import * as React from "react";

const CELL_SIZE = 32; // Matches .bg-tech-grid background-size: 32px 32px
const FADE_DURATION_MS = 1400;
const ECHO_DURATION_MS = 780;
const ECHO_DELAY_MS = 40;
const ECHO_PEAK = 0.3;

const RIPPLE_DURATION_MS = 1050;
const RIPPLE_MAX_RADIUS = 13; // In grid cells
const RIPPLE_BAND = 1.6;
const MAX_RIPPLES = 5;

const BRACKET_FADE_MS = 160;
const AXIS_TICK_RANGE = 3; // Cells outward from hovered cell

interface ActiveCell {
  col: number;
  row: number;
  colorIndex: number;
  activatedAt: number;
  duration: number;
  peak: number;
}

interface RippleWave {
  col: number;
  row: number;
  colorIndex: number;
  startedAt: number;
}

// Editorial palette derived from tokens-site.css (--accent, --accent-2, --dust, --marker)
const DARK_PALETTE = [
  { fill: "rgba(127, 200, 194, ", stroke: "rgba(127, 200, 194, ", maxAlpha: 0.24 }, // sea-glass
  { fill: "rgba(46, 124, 134, ", stroke: "rgba(127, 200, 194, ", maxAlpha: 0.30 },  // Pangong teal
  { fill: "rgba(94, 179, 178, ", stroke: "rgba(127, 200, 194, ", maxAlpha: 0.22 },  // muted teal
  { fill: "rgba(194, 174, 143, ", stroke: "rgba(194, 174, 143, ", maxAlpha: 0.16 }, // Khardung dust
  { fill: "rgba(225, 173, 28, ", stroke: "rgba(225, 173, 28, ", maxAlpha: 0.13 },   // milestone yellow
];

const LIGHT_PALETTE = [
  { fill: "rgba(46, 124, 134, ", stroke: "rgba(46, 124, 134, ", maxAlpha: 0.16 },   // Pangong teal
  { fill: "rgba(127, 200, 194, ", stroke: "rgba(46, 124, 134, ", maxAlpha: 0.22 },  // sea-glass
  { fill: "rgba(63, 143, 150, ", stroke: "rgba(46, 124, 134, ", maxAlpha: 0.15 },   // deep sea-glass
  { fill: "rgba(194, 174, 143, ", stroke: "rgba(160, 140, 110, ", maxAlpha: 0.18 }, // Khardung dust
  { fill: "rgba(225, 173, 28, ", stroke: "rgba(200, 150, 20, ", maxAlpha: 0.12 },   // milestone yellow
];

const NEIGHBORS: ReadonlyArray<[number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function hashCellColor(col: number, row: number): number {
  const n = Math.abs((col * 73856093) ^ (row * 19349663));
  return n % DARK_PALETTE.length;
}

const INTERACTIVE_SELECTOR =
  "a, button, input, textarea, select, label, code, pre, header, footer, [role='button'], [role='link']";
const TEXT_PADDING_PX = 10;

function isPointOverTextOrInteractive(target: EventTarget | null, x: number, y: number): boolean {
  if (!(target instanceof Element)) return false;

  // Skip `interactive elements, code blocks, header, and footer
  if (target.closest(INTERACTIVE_SELECTOR)) return true;

  // Check actual rendered text glyph rects (not empty space inside wide block elements like h1/p)
  let range: Range | null = null;
  for (const node of target.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
    if (!range) range = document.createRange();
    range.selectNodeContents(node);
    const rects = range.getClientRects();
    for (const rect of rects) {
      if (
        x >= rect.left - TEXT_PADDING_PX &&
        x <= rect.right + TEXT_PADDING_PX &&
        y >= rect.top - TEXT_PADDING_PX &&
        y <= rect.bottom + TEXT_PADDING_PX
      ) {
        return true;
      }
    }
  }

  return false;
}

function cellIntensity(cell: ActiveCell, now: number): number {
  const elapsed = now - cell.activatedAt;
  if (elapsed < 0 || elapsed >= cell.duration) return 0;
  const t = elapsed / cell.duration;
  return cell.peak * (1 - t) * (1 - t); // quadratic ease-out
}

/**
 * Lightweight HTML5 canvas overlay locked 1:1 to .bg-tech-grid (32px cells):
 * - Instant square fill + smooth ease-out trail on cursor hover
 * - Soft staggered diffusion echo into orthogonal neighbor cells
 * - Precision CAD corner brackets & faint cross-axis ticks on the active cell
 * - Expanding quantized sonar ripple wave on click over open grid space
 *
 * Skips text glyphs and interactive controls, respects prefers-reduced-motion,
 * ignores touch events, and stops rAF completely when idle (0% background CPU).
 */
export function InteractiveGrid() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let isDark = document.documentElement.classList.contains("dark");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId: number | null = null;
    let lastCell: { col: number; row: number } | null = null;
    let rippleColorCursor = 0;

    // Bracket fade state for smooth appear/disappear on open grid vs text
    let hoveredCell: { col: number; row: number } | null = null;
    let bracketVisible = false;
    let bracketAlpha = 0;
    let lastFrameTime = performance.now();

    const activeCells = new Map<string, ActiveCell>();
    const ripples: RippleWave[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawCell = (
      x: number,
      y: number,
      swatch: (typeof DARK_PALETTE)[number],
      intensity: number,
      drawStroke = true
    ) => {
      const fillAlpha = (swatch.maxAlpha * intensity).toFixed(4);
      ctx.fillStyle = `${swatch.fill}${fillAlpha})`;
      ctx.fillRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);

      if (drawStroke) {
        const strokeAlpha = (swatch.maxAlpha * 0.95 * intensity).toFixed(4);
        ctx.strokeStyle = `${swatch.stroke}${strokeAlpha})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }
    };

    const drawCornerBrackets = (
      col: number,
      row: number,
      scrollX: number,
      scrollY: number,
      alpha: number
    ) => {
      const x = col * CELL_SIZE - scrollX;
      const y = row * CELL_SIZE - scrollY;
      if (x + CELL_SIZE < -CELL_SIZE * AXIS_TICK_RANGE || x > width + CELL_SIZE * AXIS_TICK_RANGE) {
        return;
      }
      if (y + CELL_SIZE < -CELL_SIZE * AXIS_TICK_RANGE || y > height + CELL_SIZE * AXIS_TICK_RANGE) {
        return;
      }

      const rgb = isDark ? "127, 200, 194" : "46, 124, 134";
      const tickLen = 5;

      // Crisp corner registration brackets around the hovered cell
      ctx.strokeStyle = `rgba(${rgb}, ${(0.6 * alpha).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      // Top-left
      ctx.moveTo(x, y + tickLen);
      ctx.lineTo(x, y);
      ctx.lineTo(x + tickLen, y);
      // Top-right
      ctx.moveTo(x + CELL_SIZE - tickLen, y);
      ctx.lineTo(x + CELL_SIZE, y);
      ctx.lineTo(x + CELL_SIZE, y + tickLen);
      // Bottom-right
      ctx.moveTo(x + CELL_SIZE, y + CELL_SIZE - tickLen);
      ctx.lineTo(x + CELL_SIZE, y + CELL_SIZE);
      ctx.lineTo(x + CELL_SIZE - tickLen, y + CELL_SIZE);
      // Bottom-left
      ctx.moveTo(x + tickLen, y + CELL_SIZE);
      ctx.lineTo(x, y + CELL_SIZE);
      ctx.lineTo(x, y + CELL_SIZE - tickLen);
      ctx.stroke();

      // Whisper-soft cross-axis ticks extending outward from the active cell
      const cx = x + CELL_SIZE / 2;
      const cy = y + CELL_SIZE / 2;
      ctx.lineWidth = 1;
      for (let step = 1; step <= AXIS_TICK_RANGE; step++) {
        const stepFade = (1 - step / (AXIS_TICK_RANGE + 1)) * (isDark ? 0.32 : 0.24) * alpha;
        ctx.strokeStyle = `rgba(${rgb}, ${stepFade.toFixed(3)})`;
        const half = 3;
        ctx.beginPath();
        // Right & Left
        const rx = x + CELL_SIZE + step * CELL_SIZE;
        const lx = x - step * CELL_SIZE;
        ctx.moveTo(rx, cy - half);
        ctx.lineTo(rx, cy + half);
        ctx.moveTo(lx, cy - half);
        ctx.lineTo(lx, cy + half);
        // Down & Up
        const dy = y + CELL_SIZE + step * CELL_SIZE;
        const uy = y - step * CELL_SIZE;
        ctx.moveTo(cx - half, dy);
        ctx.lineTo(cx + half, dy);
        ctx.moveTo(cx - half, uy);
        ctx.lineTo(cx + half, uy);
        ctx.stroke();
      }
    };

    const drawRipples = (
      now: number,
      scrollX: number,
      scrollY: number,
      palette: typeof DARK_PALETTE
    ) => {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const elapsed = now - r.startedAt;
        if (elapsed >= RIPPLE_DURATION_MS) {
          ripples.splice(i, 1);
          continue;
        }

        const progress = elapsed / RIPPLE_DURATION_MS;
        const easedProgress = 1 - (1 - progress) * (1 - progress);
        const radius = RIPPLE_MAX_RADIUS * easedProgress;
        const envelope = (1 - progress) * (1 - progress);
        const swatch = palette[r.colorIndex];
        const bound = Math.ceil(radius + RIPPLE_BAND);

        for (let dr = -bound; dr <= bound; dr++) {
          const row = r.row + dr;
          const y = row * CELL_SIZE - scrollY;
          if (y + CELL_SIZE < 0 || y > height) continue;

          for (let dc = -bound; dc <= bound; dc++) {
            const dist = Math.hypot(dc, dr);
            const delta = Math.abs(dist - radius);
            if (delta > RIPPLE_BAND) continue;

            const col = r.col + dc;
            const x = col * CELL_SIZE - scrollX;
            if (x + CELL_SIZE < 0 || x > width) continue;

            const wave = 1 - delta / RIPPLE_BAND;
            const intensity = wave * wave * envelope * 0.85;
            if (intensity < 0.01) continue;

            // Keep wave crisp with subtle outer ring stroke only near the crest
            drawCell(x, y, swatch, intensity, wave > 0.45);
          }
        }

        // Brief center "+" pulse marker at click origin during the first 480ms
        if (elapsed < 480) {
          const originAlpha = (1 - elapsed / 480) * (isDark ? 0.55 : 0.42);
          const ox = r.col * CELL_SIZE - scrollX + CELL_SIZE / 2;
          const oy = r.row * CELL_SIZE - scrollY + CELL_SIZE / 2;
          const arm = 5 + (elapsed / 480) * 5;
          ctx.strokeStyle = `${swatch.stroke}${originAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(ox - arm, oy);
          ctx.lineTo(ox + arm, oy);
          ctx.moveTo(ox, oy - arm);
          ctx.lineTo(ox, oy + arm);
          ctx.stroke();
        }
      }
    };

    const draw = (now: number) => {
      const dt = Math.max(0, Math.min(now - lastFrameTime, 100));
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;
      const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;

      // 1. Expanding click ripples
      if (ripples.length > 0) {
        drawRipples(now, scrollX, scrollY, palette);
      }

      // 2. Hover trails & neighbor echoes
      for (const [key, cell] of activeCells) {
        const elapsed = now - cell.activatedAt;
        if (elapsed >= cell.duration) {
          activeCells.delete(key);
          continue;
        }
        if (elapsed < 0) continue; // Delayed neighbor echo waiting to start

        const intensity = cellIntensity(cell, now);
        if (intensity <= 0.005) continue;

        const x = cell.col * CELL_SIZE - scrollX;
        const y = cell.row * CELL_SIZE - scrollY;
        if (x + CELL_SIZE < 0 || x > width || y + CELL_SIZE < 0 || y > height) {
          continue;
        }

        drawCell(x, y, palette[cell.colorIndex], intensity, cell.peak > 0.5);
      }

      // 3. Precision CAD corner brackets & cross-axis ticks
      const targetAlpha = bracketVisible ? 1 : 0;
      if (bracketAlpha !== targetAlpha) {
        const step = dt / BRACKET_FADE_MS;
        bracketAlpha =
          targetAlpha > bracketAlpha
            ? Math.min(1, bracketAlpha + step)
            : Math.max(0, bracketAlpha - step);
      }

      if (hoveredCell && bracketAlpha > 0.01) {
        drawCornerBrackets(hoveredCell.col, hoveredCell.row, scrollX, scrollY, bracketAlpha);
      } else if (!bracketVisible && bracketAlpha === 0) {
        hoveredCell = null;
      }

      const needsMoreFrames =
        activeCells.size > 0 || ripples.length > 0 || bracketAlpha !== targetAlpha;

      if (needsMoreFrames) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const scheduleDraw = () => {
      if (rafId === null && !motionQuery.matches) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const activateCell = (
      col: number,
      row: number,
      now: number,
      peak = 1,
      duration = FADE_DURATION_MS,
      delay = 0
    ) => {
      const key = `${col},${row}`;
      const existing = activeCells.get(key);
      if (existing) {
        // Don't let a soft neighbor echo downgrade a freshly hovered cell
        if (peak < 1 && cellIntensity(existing, now) > peak) return;
        existing.activatedAt = now + delay;
        existing.duration = duration;
        existing.peak = peak;
      } else {
        activeCells.set(key, {
          col,
          row,
          colorIndex: hashCellColor(col, row),
          activatedAt: now + delay,
          duration,
          peak,
        });
      }
    };

    const activateWithEcho = (col: number, row: number, now: number, includeEcho: boolean) => {
      activateCell(col, row, now, 1, FADE_DURATION_MS, 0);
      if (includeEcho) {
        for (const [dc, dr] of NEIGHBORS) {
          activateCell(col + dc, row + dr, now, ECHO_PEAK, ECHO_DURATION_MS, ECHO_DELAY_MS);
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || motionQuery.matches) return;

      if (isPointOverTextOrInteractive(e.target, e.clientX, e.clientY)) {
        lastCell = null;
        if (bracketVisible) {
          bracketVisible = false;
          scheduleDraw();
        }
        return;
      }

      const col = Math.floor((e.clientX + window.scrollX) / CELL_SIZE);
      const row = Math.floor((e.clientY + window.scrollY) / CELL_SIZE);
      const now = performance.now();

      hoveredCell = { col, row };
      bracketVisible = true;

      if (lastCell && (lastCell.col !== col || lastCell.row !== row)) {
        // Interpolate fast cursor swipes so no squares are skipped
        const dc = col - lastCell.col;
        const dr = row - lastCell.row;
        const steps = Math.min(Math.max(Math.abs(dc), Math.abs(dr)), 20);
        for (let i = 1; i <= steps; i++) {
          const ic = Math.round(lastCell.col + (dc * i) / steps);
          const ir = Math.round(lastCell.row + (dr * i) / steps);
          // Only ripple neighbors at the landing cell to keep fast swipes crisp
          activateWithEcho(ic, ir, now, i === steps);
        }
      } else {
        activateWithEcho(col, row, now, !lastCell);
      }

      lastCell = { col, row };
      scheduleDraw();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0 || motionQuery.matches) return;
      if (isPointOverTextOrInteractive(e.target, e.clientX, e.clientY)) return;

      const col = Math.floor((e.clientX + window.scrollX) / CELL_SIZE);
      const row = Math.floor((e.clientY + window.scrollY) / CELL_SIZE);
      const colorIndex = rippleColorCursor % DARK_PALETTE.length;
      rippleColorCursor += 1;

      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({ col, row, colorIndex, startedAt: performance.now() });
      scheduleDraw();
    };

    const clearHover = () => {
      lastCell = null;
      if (bracketVisible) {
        bracketVisible = false;
        scheduleDraw();
      }
    };

    const handleScroll = () => {
      if (activeCells.size > 0 || ripples.length > 0 || hoveredCell) {
        scheduleDraw();
      }
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        activeCells.clear();
        ripples.length = 0;
        hoveredCell = null;
        bracketVisible = false;
        bracketAlpha = 0;
        ctx.clearRect(0, 0, width, height);
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
      if (activeCells.size > 0 || ripples.length > 0 || hoveredCell) scheduleDraw();
    });

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerleave", clearHover, { passive: true });
    window.addEventListener("blur", clearHover, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerleave", clearHover);
      window.removeEventListener("blur", clearHover);
      window.removeEventListener("scroll", handleScroll);
      motionQuery.removeEventListener("change", handleMotionChange);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 print:hidden"
    />
  );
}
