"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const LAND_GLSL_HELPERS = /* glsl */ `
  // Procedural 3D spherical landmass mask so continents read clearly without external textures
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
          mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
          mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.04 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }
`;

export function CyberGlobe3D() {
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
    scene.fog = new THREE.FogExp2(0x273338, 0.085);

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0.55, 6.4);
    camera.lookAt(0, -0.22, 0);

    const root = new THREE.Group();
    root.position.set(0.95, -0.15, 0);
    scene.add(root);

    const globeGroup = new THREE.Group();
    root.add(globeGroup);

    const disposables: { dispose: () => void }[] = [];

    // 1. Geodesic wireframe shell (#618764)
    const wireGeo = new THREE.IcosahedronGeometry(1.54, 3);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x618764,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    globeGroup.add(wireMesh);
    disposables.push(wireGeo, wireMat);

    // 2. Dotted continent & ocean particle sphere with custom GLSL shader
    const pointCount = 4200;
    const positions = new Float32Array(pointCount * 3);
    const phases = new Float32Array(pointCount);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const radius = 1.56;

    for (let i = 0; i < pointCount; i++) {
      const y = 1 - (i / (pointCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      positions[i * 3] = Math.cos(theta) * r * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = Math.sin(theta) * r * radius;
      phases[i] = (i % 97) / 97;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const pointsMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPointScale: { value: 1 },
        uColorLand: { value: new THREE.Color(0xc5d3b4) },
        uColorAccent: { value: new THREE.Color(0x9cb080) },
        uColorOcean: { value: new THREE.Color(0x2b5748) },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        uniform float uPointScale;
        varying vec3 vLocalPos;
        varying float vPulse;

        ${LAND_GLSL_HELPERS}

        void main() {
          vLocalPos = normalize(position);
          float land = smoothstep(0.47, 0.56, fbm(vLocalPos * 2.35 + vec3(0.4, 0.2, 0.9)));
          float scan = 0.5 + 0.5 * sin(vLocalPos.y * 4.5 - uTime * 1.4 + aPhase * 6.2831);
          vPulse = mix(0.25, 1.0, land) * (0.72 + 0.28 * scan);

          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float baseSize = mix(2.2, 5.4, land);
          gl_PointSize = baseSize * uPointScale * (10.0 / max(-mvPosition.z, 1.0));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorLand;
        uniform vec3 uColorAccent;
        uniform vec3 uColorOcean;
        varying vec3 vLocalPos;
        varying float vPulse;

        ${LAND_GLSL_HELPERS}

        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;

          float soft = smoothstep(0.5, 0.08, d);
          float land = smoothstep(0.47, 0.56, fbm(vLocalPos * 2.35 + vec3(0.4, 0.2, 0.9)));
          vec3 col = mix(uColorOcean, mix(uColorAccent, uColorLand, land), land);
          float alpha = soft * mix(0.22, 0.92, land) * vPulse;

          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const globePoints = new THREE.Points(pointsGeo, pointsMat);
    globeGroup.add(globePoints);
    disposables.push(pointsGeo, pointsMat);

    // 3. Fresnel atmospheric rim glow (#9CB080)
    const rimGeo = new THREE.SphereGeometry(1.63, 48, 48);
    const rimMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(0x9cb080) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(dot(-vNormal, vViewDir), 0.0), 3.2);
          gl_FragColor = vec4(uColor, fresnel * 0.42);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    globeGroup.add(rimMesh);
    disposables.push(rimGeo, rimMat);

    // 4. Holographic pedestal rings beneath the globe
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.78, 0);
    pedestalGroup.rotation.x = -Math.PI / 2;
    root.add(pedestalGroup);

    const ringSpecs = [
      { inner: 1.05, outer: 1.12, segs: 6, speed: 0.35, color: 0x9cb080, opacity: 0.55 },
      { inner: 1.32, outer: 1.4, segs: 10, speed: -0.25, color: 0x618764, opacity: 0.48 },
      { inner: 1.62, outer: 1.68, segs: 14, speed: 0.18, color: 0x9cb080, opacity: 0.38 },
      { inner: 1.94, outer: 1.98, segs: 4, speed: -0.12, color: 0x2b5748, opacity: 0.55 },
    ];

    const ringMeshes: { mesh: THREE.Mesh; speed: number }[] = [];

    for (const spec of ringSpecs) {
      const rGeo = new THREE.RingGeometry(spec.inner, spec.outer, 96);
      const rMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(spec.color) },
          uOpacity: { value: spec.opacity },
          uSegs: { value: spec.segs },
        },
        vertexShader: /* glsl */ `
          varying vec2 vPos;
          void main() {
            vPos = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uSegs;
          varying vec2 vPos;
          void main() {
            float angle = atan(vPos.y, vPos.x);
            float dash = smoothstep(-0.1, 0.15, sin(angle * uSegs));
            gl_FragColor = vec4(uColor, uOpacity * dash);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      pedestalGroup.add(rMesh);
      ringMeshes.push({ mesh: rMesh, speed: spec.speed });
      disposables.push(rGeo, rMat);
    }

    // 5. Subtle perspective grid beneath pedestal
    const grid = new THREE.GridHelper(18, 28, 0x618764, 0x2b5748);
    grid.position.set(0, -1.9, 0);
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    for (const gm of gridMats) {
      gm.transparent = true;
      gm.opacity = 0.18;
      disposables.push(gm);
    }
    disposables.push(grid.geometry);
    root.add(grid);

    // 6. Ambient 3D floating telemetry particles (circle, square, pentagon, octagon)
    type StarShape = "circle" | "square" | "pentagon" | "octagon";
    const createShapeTexture = (shape: StarShape) => {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const g = c.getContext("2d");
      if (g) {
        g.fillStyle = "#ffffff";
        g.beginPath();
        const cx = 32;
        const cy = 32;
        const rad = 22;
        if (shape === "circle") {
          g.arc(cx, cy, rad, 0, Math.PI * 2);
        } else if (shape === "square") {
          g.rect(cx - rad * 0.82, cy - rad * 0.82, rad * 1.64, rad * 1.64);
        } else {
          const sides = shape === "pentagon" ? 5 : 8;
          for (let s = 0; s < sides; s++) {
            const a = (s / sides) * Math.PI * 2 - Math.PI / 2;
            const px = cx + Math.cos(a) * rad;
            const py = cy + Math.sin(a) * rad;
            if (s === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.closePath();
        }
        g.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      disposables.push(tex);
      return tex;
    };

    const starLayers: { points: THREE.Points; depthFactor: number }[] = [];
    const shapes: StarShape[] = ["circle", "square", "pentagon", "octagon"];

    for (let s = 0; s < shapes.length; s++) {
      const count = 260;
      const sPos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        // Add very-close foreground stars (z ~5.0–5.85 near camera at 6.4), mid-near, and background
        if (i < 16) {
          sPos[i * 3] = (Math.random() - 0.5) * 7.2;
          sPos[i * 3 + 1] = (Math.random() - 0.5) * 2.8;
          sPos[i * 3 + 2] = 5.0 + Math.random() * 0.85;
        } else if (i % 3 === 0) {
          sPos[i * 3] = (Math.random() - 0.5) * 14.0;
          sPos[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
          sPos[i * 3 + 2] = 2.2 + Math.random() * 2.7;
        } else {
          sPos[i * 3] = (Math.random() - 0.5) * 34.0;
          sPos[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
          sPos[i * 3 + 2] = -5.5 + Math.random() * 7.5;
        }
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
      const sMat = new THREE.PointsMaterial({
        color: s % 2 === 0 ? 0x9cb080 : 0x618764,
        map: createShapeTexture(shapes[s]),
        size: s === 1 ? 0.065 : 0.075,
        transparent: true,
        opacity: 0.55,
        alphaTest: 0.05,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const pts = new THREE.Points(sGeo, sMat);
      scene.add(pts);
      starLayers.push({ points: pts, depthFactor: 0.18 + s * 0.04 });
      disposables.push(sGeo, sMat);
    }

    // Pointer parallax & resize
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let prevPx: number | null = null;
    let prevPy: number | null = null;
    let lastMoveAt = 0;
    let idleSpin = 0;
    let idleSpeed = 0;

    const projVec = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lastMoveAt = performance.now();

      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);

      if (prevPx === null || prevPy === null) {
        prevPx = e.clientX;
        prevPy = e.clientY;
        return;
      }

      const dx = (e.clientX - prevPx) / w;
      const dy = (e.clientY - prevPy) / h;
      prevPx = e.clientX;
      prevPy = e.clientY;

      // Project globe center to screen coordinates to weight proximity
      projVec.copy(root.position).project(camera);
      const gx = (projVec.x * 0.5 + 0.5) * w;
      const gy = (-projVec.y * 0.5 + 0.5) * h;
      const normDist = Math.hypot(e.clientX - gx, e.clientY - gy) / (Math.min(w, h) * 0.42);

      // Moving directly across the globe has much higher weight than far away
      const proximityWeight = 0.22 + 1.85 * Math.exp(-normDist * normDist * 1.8);

      targetMx += dx * proximityWeight * 1.45;
      targetMy = Math.max(-0.45, Math.min(0.45, targetMy + dy * proximityWeight * 0.9));
    };

    const BASE_CONTAINER_H = 832;
    const BASE_VISIBLE_H = 2 * Math.tan(THREE.MathUtils.degToRad(42 / 2)) * 6.4;

    const onResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 0.75), 2);
      renderer.setPixelRatio(dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      // Keep globe diameter and position locked to the 66rem content column,
      // invariant across browser zoom levels, ultrawide monitors, and mobile.
      const pxPerWorld = h / BASE_VISIBLE_H;
      const maxDiameterPx = w < 640 ? w * 0.86 : Math.min(w * 0.68, 550);
      const widthCapScale = maxDiameterPx / (3.26 * pxPerWorld);
      const heightCapScale = h / BASE_CONTAINER_H;
      const globeScale = Math.max(0.55, Math.min(1, widthCapScale, heightCapScale));
      root.scale.setScalar(globeScale);

      const t = Math.max(0, Math.min(1, (w - 560) / 460));
      const smoothT = t * t * (3 - 2 * t);
      const xOffsetPx = smoothT * 295 + (1 - smoothT) * Math.min(w * 0.06, 28);
      root.position.x = xOffsetPx / pxPerWorld;
      root.position.y = -0.15 + (1 - smoothT) * 0.18;

      pointsMat.uniforms.uPointScale.value = globeScale * Math.min(Math.max(dpr, 0.85), 1.35);
    };

    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => onResize())
        : null;
    ro?.observe(container);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let raf = 0;
    let paused = document.hidden;

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && !prefersReduced && !raf) {
        clock.getDelta();
        raf = window.requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const animate = () => {
      raf = 0;
      if (paused) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const isIdle = performance.now() - lastMoveAt > 900;

      const targetSpeed = isIdle ? 0.08 : 0;
      const rampRate = isIdle ? 1.1 : 4.5;
      idleSpeed += (targetSpeed - idleSpeed) * Math.min(1, dt * rampRate);
      idleSpin += dt * idleSpeed;

      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;

      pointsMat.uniforms.uTime.value = elapsed;
      globeGroup.rotation.y = idleSpin + mx * 1.35;
      globeGroup.rotation.x = 0.18 - my * 0.75;
      globeGroup.rotation.z = -0.08 + mx * 0.15;

      for (const rm of ringMeshes) {
        rm.mesh.rotation.z = idleSpin * rm.speed * 1.2 + mx * rm.speed * 2.5;
      }

      for (const layer of starLayers) {
        layer.points.rotation.y = idleSpin * layer.depthFactor + mx * layer.depthFactor;
        layer.points.rotation.x = -my * (layer.depthFactor * 0.6);
      }
      root.rotation.y = mx * 0.2;

      renderer.render(scene, camera);

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(animate);
      }
    };

    if (prefersReduced) {
      renderer.render(scene, camera);
    } else {
      raf = window.requestAnimationFrame(animate);
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="cyber-globe-wrap" aria-hidden="true">
      <div ref={containerRef} className="cyber-globe-canvas" />
      <div className="cyber-globe-scrim" />
    </div>
  );
}
