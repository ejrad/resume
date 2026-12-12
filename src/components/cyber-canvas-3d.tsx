"use client";

import { useEffect, useRef } from "react";

type Vec3 = [number, number, number];

const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_VERTS: Vec3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];
const VERTS: Vec3[] = RAW_VERTS.map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});
const EDGES: [number, number][] = [
  [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
  [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
  [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
  [4, 9], [9, 8], [8, 6], [6, 2], [2, 4],
  [1, 9], [5, 4], [11, 2], [10, 6], [7, 8],
  [0, 1], [3, 2],
];

// Minimal 3D orbital ring around the polyhedron
const RING_STEPS = 48;
const RING_VERTS: Vec3[] = Array.from({ length: RING_STEPS }, (_, i) => {
  const a = (i / RING_STEPS) * Math.PI * 2;
  return [Math.cos(a) * 1.38, Math.sin(a) * 0.28, Math.sin(a) * 1.38];
});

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
      targetMx = (e.clientX / Math.max(width, 1) - 0.5) * 0.45;
      targetMy = (e.clientY / Math.max(height, 1) - 0.5) * 0.45;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const project = (
      [vx, vy, vz]: Vec3,
      cosY: number,
      sinY: number,
      cosX: number,
      sinX: number,
      cx: number,
      cy: number,
      scale: number,
      fov: number
    ) => {
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;
      const depth = fov / (fov + z2);
      return {
        x: cx + x1 * scale * depth,
        y: cy + y2 * scale * depth,
        z: z2,
      };
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;

      const t = prefersReduced ? 0.4 : time * 0.00025;
      const rotY = t + mx;
      const rotX = t * 0.65 - my;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const scale = Math.min(width, height) * 0.34;
      const cx = width * 0.78;
      const cy = height * 0.34;
      const fov = 3.2;

      // Subtle 3D orbital ring
      const ringProjected = RING_VERTS.map((v) =>
        project(v, cosY, sinY, cosX, sinX, cx, cy, scale, fov)
      );
      ctx.lineWidth = 1;
      for (let i = 0; i < RING_STEPS; i++) {
        const p1 = ringProjected[i];
        const p2 = ringProjected[(i + 1) % RING_STEPS];
        const avgZ = (p1.z + p2.z) * 0.5;
        const alpha = Math.max(0.04, Math.min(0.18, 0.11 - avgZ * 0.06));
        ctx.strokeStyle = `rgba(97, 135, 100, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Polyhedron edges
      const projected = VERTS.map((v) =>
        project(v, cosY, sinY, cosX, sinX, cx, cy, scale, fov)
      );

      for (const [a, b] of EDGES) {
        const p1 = projected[a];
        const p2 = projected[b];
        const avgZ = (p1.z + p2.z) * 0.5;
        const alpha = Math.max(0.06, Math.min(0.28, 0.18 - avgZ * 0.1));
        ctx.strokeStyle = `rgba(156, 176, 128, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Vertices
      for (const p of projected) {
        const alpha = Math.max(0.12, Math.min(0.45, 0.28 - p.z * 0.15));
        ctx.fillStyle = `rgba(156, 176, 128, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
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
