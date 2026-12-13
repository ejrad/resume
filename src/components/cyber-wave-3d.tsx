"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function CyberWave3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      40
    );
    camera.position.set(0, 2.3, 6.2);
    camera.lookAt(0, -0.1, 0);

    // 3D dot-plane grid (centered, calm bay-wave swells)
    const cols = 88;
    const rows = 54;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);

    const spanX = 11.5;
    const spanZ = 7.4;

    let ptr = 0;
    let uvPtr = 0;
    for (let r = 0; r < rows; r++) {
      const nz = r / (rows - 1);
      const z = (nz - 0.5) * spanZ;
      for (let c = 0; c < cols; c++) {
        const nx = c / (cols - 1);
        const x = (nx - 0.5) * spanX;
        positions[ptr++] = x;
        positions[ptr++] = 0;
        positions[ptr++] = z;
        uvs[uvPtr++] = nx;
        uvs[uvPtr++] = nz;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aUv", new THREE.BufferAttribute(uvs, 2));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uCrest: { value: new THREE.Color(0xc5d3b4) },
        uMid: { value: new THREE.Color(0x9cb080) },
        uTrough: { value: new THREE.Color(0x2b5748) },
      },
      vertexShader: /* glsl */ `
        attribute vec2 aUv;
        uniform float uTime;
        varying float vHeight;
        varying vec2 vUv;

        void main() {
          vUv = aUv;
          vec3 p = position;

          // Calm bay-like overlapping swells
          float w1 = sin(p.x * 0.72 + uTime * 0.85) * 0.22;
          float w2 = cos(p.z * 0.95 - uTime * 0.65) * 0.16;
          float w3 = sin((p.x * 0.55 + p.z * 0.65) + uTime * 0.52) * 0.12;
          float y = w1 + w2 + w3;

          p.y = y;
          vHeight = clamp((y + 0.5) / 1.0, 0.0, 1.0);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = mix(2.2, 4.4, vHeight) * (9.5 / max(-mv.z, 1.0));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uCrest;
        uniform vec3 uMid;
        uniform vec3 uTrough;
        varying float vHeight;
        varying vec2 vUv;

        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;

          float soft = smoothstep(0.5, 0.08, d);
          vec3 col = mix(uTrough, mix(uMid, uCrest, smoothstep(0.45, 0.95, vHeight)), smoothstep(0.15, 0.8, vHeight));

          // Smooth radial fade at edges so the plane sits naturally inside the section
          float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
          float edgeZ = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.8, vUv.y);
          float alpha = soft * mix(0.22, 0.88, vHeight) * edgeX * edgeZ;

          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const points = new THREE.Points(geo, mat);
    points.rotation.x = 0.08;
    scene.add(points);

    const onResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => onResize())
        : null;
    ro?.observe(container);

    const clock = new THREE.Clock();
    let raf = 0;
    let inView = false;
    let tabHidden = document.hidden;

    const animate = () => {
      raf = 0;
      if (tabHidden || !inView) return;

      clock.getDelta();
      mat.uniforms.uTime.value = clock.elapsedTime;
      renderer.render(scene, camera);

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(animate);
      }
    };

    const syncLoop = () => {
      if (!tabHidden && inView && !prefersReduced && !raf) {
        clock.getDelta();
        raf = window.requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        if (inView && prefersReduced) {
          renderer.render(scene, camera);
        } else {
          syncLoop();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibility = () => {
      tabHidden = document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="cyber-wave-wrap" aria-hidden="true">
      <div ref={containerRef} className="cyber-wave-canvas" />
    </div>
  );
}
