"use client";

import { useEffect, useRef } from "react";

// Brand palette RGB stops for the dot-plane gradient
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
      targetMx = (e.clientX / Math.max(width, 1) - 0.5) * 0.14;
      targetMy = (e.clientY / Math.max(height, 1) - 0.5) * 0.08;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const cols = 30;
    const rows = 18;

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mx += (targetMx - mx) * 0.05;
      my += (targetMy - my) * 0.05;

      const t = prefersReduced ? 0 : time * 0.0012;
      const fov = 3.2;
      const tiltX = 0.92 + my; // tilted receding ground/horizon plane
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosY = Math.cos(mx);
      const sinY = Math.sin(mx);

      const cx = width * 0.5;
      const cy = height * 0.44;
      const spreadX = Math.max(width * 0.72, 680);
      const spreadZ = 3.2;

      for (let r = 0; r < rows; r++) {
        const nz = r / (rows - 1); // 0 = far, 1 = near
        const zBase = (0.5 - nz) * spreadZ;

        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1); // 0 = left, 1 = right
          const xBase = (nx - 0.5) * 2.4;

          const wave = prefersReduced
            ? 0
            : Math.sin(nx * 5.2 + t) * 0.055 + Math.cos(nz * 4.4 - t * 0.8) * 0.055;
          const yBase = 0.22 + wave;

          // Rotate Y (mouse parallax) then X (plane tilt)
          const x1 = xBase * cosY - zBase * sinY;
          const z1 = xBase * sinY + zBase * cosY;
          const y2 = yBase * cosX - z1 * sinX;
          const z2 = yBase * sinX + z1 * cosX;

          const depth = fov / (fov + z2 + 1.6);
          if (depth <= 0) continue;

          const sx = cx + x1 * spreadX * 0.45 * depth;
          const sy = cy + y2 * height * 0.55 * depth;
          const radius = Math.max(0.9, 2.5 * depth);

          // Gradient across palette from foreground/right (#9CB080) to far/left (#2B5748)
          const gradT = 1 - (nz * 0.6 + nx * 0.4);
          const [cr, cg, cb] = samplePalette(gradT);

          // Fade smoothly at far horizon and side edges
          const edgeFade = Math.sin(nx * Math.PI);
          const depthFade = Math.pow(nz, 0.75);
          const alpha = Math.max(0.04, Math.min(0.75, 0.72 * depthFade * edgeFade));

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
