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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetMx = (e.clientX / Math.max(width, 1) - 0.5) * 0.08;
      targetMy = (e.clientY / Math.max(height, 1) - 0.5) * 0.04;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const cols = 36;
    const rows = 26;

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;

      const t = prefersReduced ? 0 : time * 0.001;
      const fov = 1.6;
      // Right above the plane, looking forward and down ~5 degrees
      const tiltX = (5 * Math.PI) / 180 + my;
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosY = Math.cos(mx);
      const sinY = Math.sin(mx);

      const cx = width * 0.5;
      const horizonY = height * 0.42;
      const scale = Math.max(width, height) * 0.85;

      for (let r = 0; r < rows; r++) {
        const nz = r / (rows - 1); // 0 = far horizon, 1 = near foreground
        const zBase = (1 - nz) * 4.8 + 0.25;

        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1); // 0 = left, 1 = right
          const xBase = (nx - 0.5) * 5.2;

          const wave = prefersReduced
            ? 0
            : Math.sin(nx * 6 + t) * 0.025 + Math.cos(nz * 5 - t * 0.8) * 0.025;
          const yBase = 0.09 + wave;

          const x1 = xBase * cosY - zBase * sinY;
          const z1 = xBase * sinY + zBase * cosY;
          const y2 = yBase * cosX - z1 * sinX;
          const z2 = yBase * sinX + z1 * cosX;

          const depth = fov / (fov + z2);
          if (depth <= 0) continue;

          const sx = cx + x1 * scale * depth;
          const sy = horizonY + y2 * scale * depth;
          const radius = Math.max(0.8, 2.8 * depth);

          // Gradient across palette: #9CB080 near foreground -> #618764 mid -> #2B5748 far horizon
          const gradT = 1 - nz;
          const [cr, cg, cb] = samplePalette(gradT);

          const edgeFade = Math.sin(nx * Math.PI);
          const depthFade = Math.pow(nz, 0.7);
          const alpha = Math.max(0.05, Math.min(0.65, 0.58 * depthFade * edgeFade));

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
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="cyber-canvas-3d" aria-hidden="true" />;
}
