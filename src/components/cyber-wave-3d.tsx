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

    const pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 0.75), 2);
    renderer.setPixelRatio(pixelRatio);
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

    // 3D dot-plane grid (wide span so zoomed-out viewports have no abrupt sides)
    const cols = 190;
    const rows = 76;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);

    const spanX = 24.0;
    const spanZ = 9.0;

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
        uPointScale: { value: 1 },
        uSpanX: { value: spanX },
        uSpanZ: { value: spanZ },
        uCrest: { value: new THREE.Color(0xc5d3b4) },
        uMid: { value: new THREE.Color(0x9cb080) },
        uTrough: { value: new THREE.Color(0x2b5748) },
      },
      vertexShader: /* glsl */ `
        attribute vec2 aUv;
        uniform float uTime;
        uniform float uPointScale;
        uniform float uSpanX;
        uniform float uSpanZ;
        varying float vHeight;
        varying vec2 vUv;

        void main() {
          // Drift dots slowly toward bottom-left (50% less horizontal, 25% more downward)
          float driftX = -uTime * 0.045;
          float driftZ = uTime * 0.1125;
          float px = mod(position.x + driftX + uSpanX * 0.5, uSpanX) - uSpanX * 0.5;
          float pz = mod(position.z + driftZ + uSpanZ * 0.5, uSpanZ) - uSpanZ * 0.5;

          vUv = vec2((px + uSpanX * 0.5) / uSpanX, (pz + uSpanZ * 0.5) / uSpanZ);

          // 10 choppy overlapping bay wave components (25% slower vertical oscillation)
          float wt = uTime * 0.75;
          float y = 0.0;
          y += sin(px * 3.1 + pz * 0.9 + wt * 0.95) * 0.065;
          y += cos(pz * 3.6 - px * 1.1 - wt * 0.80) * 0.060;
          y += sin(px * 4.4 - pz * 2.8 + wt * 1.10) * 0.052;
          y += cos(px * 2.4 + pz * 4.7 - wt * 0.72) * 0.050;
          y += sin(px * 5.2 + pz * 2.1 + wt * 1.25) * 0.042;
          y += cos(pz * 5.5 - px * 2.3 + wt * 0.90) * 0.040;
          y += sin(px * 3.8 + pz * 4.1 - wt * 1.05) * 0.038;
          y += cos(px * 6.1 - pz * 3.4 - wt * 1.15) * 0.032;
          y += sin(length(vec2(px, pz) - vec2(2.2, -1.1)) * 4.2 - wt * 1.08) * 0.035;
          y += cos(length(vec2(px, pz) - vec2(-2.4, 1.3)) * 4.8 - wt * 1.00) * 0.032;
          y *= 0.68;

          vec3 p = vec3(px, y, pz);
          vHeight = clamp((y + 0.19) / 0.38, 0.0, 1.0);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = mix(2.4, 4.6, vHeight) * uPointScale * (9.5 / max(-mv.z, 1.0));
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
          vec3 col = mix(uTrough, mix(uMid, uCrest, smoothstep(0.4, 0.92, vHeight)), smoothstep(0.12, 0.78, vHeight));

          // Keep dots crisp with a gentle edge fade
          float edgeX = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
          float edgeZ = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
          float alpha = soft * mix(0.45, 0.96, vHeight) * edgeX * edgeZ;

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
      const aspect = w / h;
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 0.75), 2);
      renderer.setPixelRatio(dpr);

      const baseFov = 40;
      const minAspect = 1.35;
      if (aspect < minAspect) {
        const halfHFov = Math.atan(
          Math.tan(THREE.MathUtils.degToRad(baseFov / 2)) * minAspect
        );
        const responsiveFov = THREE.MathUtils.radToDeg(
          2 * Math.atan(Math.tan(halfHFov) / Math.max(aspect, 0.4))
        );
        camera.fov = Math.min(68, Math.max(baseFov, responsiveFov));
      } else {
        camera.fov = baseFov;
      }

      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      mat.uniforms.uPointScale.value =
        Math.min(Math.max(dpr, 0.85), 1.35) * (aspect < 1 ? 0.88 : 1);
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
