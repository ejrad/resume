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
    let raf = 0;
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || document.documentElement.scrollHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetMx = (e.clientX / Math.max(width, 1) - 0.5) * 0.06;
      targetMy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.025;
    };

    resize();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => resize())
        : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const cols = 42;
    const rows = 36;
    const pitchRad = (5 * Math.PI) / 180; // 5 degrees forward-down

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;

      const t = prefersReduced ? 0 : time * 0.0011;
      const focal = width * 0.85;
      const cx = width * 0.5;
      const horizonY = Math.min(240, height * 0.08);
      const camHeight = Math.max(1.8, (height / Math.max(focal, 1)) * 0.95);

      const pitch = pitchRad + my;
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const cosY = Math.cos(mx);
      const sinY = Math.sin(mx);

      for (let r = 0; r < rows; r++) {
        // Exponential depth spacing so dots distribute evenly from horizon to bottom
        const nz = r / (rows - 1); // 0 = far horizon, 1 = near foreground
        const wz = 0.75 * Math.pow(36, 1 - nz);

        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1);
          const wx = (nx - 0.5) * wz * 1.9;

          const wave = prefersReduced
            ? 0
            : Math.sin(nx * 7 + t) * 0.08 + Math.cos(nz * 6 - t * 0.8) * 0.08;

          const x1 = wx * cosY - wz * sinY;
          const z1 = wx * sinY + wz * cosY;
          const dy = camHeight + wave;

          const yCam = dy * cosP - z1 * sinP;
          const zCam = dy * sinP + z1 * cosP;
          if (zCam <= 0.2) continue;

          const sx = cx + (x1 / zCam) * focal;
          const sy = horizonY + (yCam / zCam) * focal;
          if (sx < -10 || sx > width + 10 || sy < -10 || sy > height + 10) continue;

          const radius = Math.max(1.0, Math.min(3.4, (3.6 / zCam) * 1.4));

          const gradT = 1 - nz;
          const [cr, cg, cb] = samplePalette(gradT);
          const edgeFade = Math.sin(nx * Math.PI);
          const alpha = Math.max(0.08, Math.min(0.6, (0.15 + 0.45 * nz) * edgeFade));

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
