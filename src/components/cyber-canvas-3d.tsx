"use client";

import { useEffect, useRef } from "react";

const PALETTE: [number, number, number][] = [
  [156, 176, 128], // #9CB080
  [97, 135, 100],  // #618764
  [43, 87, 72],    // #2B5748
];

function samplePalette(t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (PALETTE.length - 1);
  const i = Math.min(PALETTE.length - 2, Math.floor(scaled));
  const f = scaled - i;
  const a = PALETTE[i];
  const b = PALETTE[i + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

export function CyberCanvas3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || document.documentElement.scrollHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetMx = (e.clientX / Math.max(width, 1) - 0.5) * 14;
      targetMy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 14;
    };

    resize();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resize())
        : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const spacing = 36;

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;

      const t = prefersReduced ? 0 : time * 0.0014;
      const cols = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;
      const fov = 900;

      for (let r = 0; r < rows; r++) {
        const py = r * spacing;
        const ny = py / Math.max(height, 1);

        for (let c = 0; c < cols; c++) {
          const px = c * spacing;
          const nx = px / Math.max(width, 1);

          // Top-down view directly above the plane with subtle 3D wave depth
          const wave = prefersReduced
            ? 0
            : Math.sin(nx * 7 + t) * 28 + Math.cos(ny * 12 - t * 0.85) * 28;
          const z = wave;
          const depth = fov / (fov + z);

          const cx = width * 0.5;
          const sx = cx + (px - cx) * depth + mx * (1 - depth) * 4;
          const sy = py + my * (1 - depth) * 4;
          const radius = Math.max(1.0, 1.85 * depth);

          // Smooth gradient across palette from top-left (#9CB080) to bottom-right (#2B5748)
          const gradT = ny * 0.65 + nx * 0.35;
          const [cr, cg, cb] = samplePalette(gradT);
          const alpha = Math.max(0.14, Math.min(0.42, 0.28 + (depth - 1) * 1.4));

          ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(drawFrame);
      }
    };

    raf = window.requestAnimationFrame(drawFrame);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="cyber-canvas-3d" aria-hidden="true" />;
}
