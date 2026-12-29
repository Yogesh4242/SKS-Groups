//projects/project2/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";

// ─── Camera Views (front, back, top only) ────────────────────────────────────
const TARGET = new THREE.Vector3(0, 2, 0);

const VIEWS = {
  front: { position: new THREE.Vector3(5.577, 1.029, -4.799) },
  back:  { position: new THREE.Vector3(-4, 4, 12) },
  top:   { position: new THREE.Vector3(0, 14, 0) },
};

type ViewKey = keyof typeof VIEWS;

// ─── Azimuth limits per view ──────────────────────────────────────────────────
const AZIMUTH = {
  front: { min: Math.PI - (Math.PI * 0.55), max: Math.PI + (Math.PI * 0.55) },
  back:  { min: -(Math.PI * 0.55),           max:  Math.PI * 0.55            },
  top:   { min: -Infinity,                   max:  Infinity                  },
};

// ─── Zoom limits per view ─────────────────────────────────────────────────────
const ZOOM_MAX: Record<ViewKey, number> = {
  front: VIEWS.front.position.distanceTo(new THREE.Vector3(0, 2, 0)),
  back:  VIEWS.back.position.distanceTo(new THREE.Vector3(0, 2, 0)),
  top:   35,
};

// ─── Easing ───────────────────────────────────────────────────────────────────
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const TRANSITION_DURATION = 1.1;

// ─── Apply orbit limits ───────────────────────────────────────────────────────
function applyLimits(controls: OrbitControls, v: ViewKey) {
  controls.minAzimuthAngle = AZIMUTH[v].min;
  controls.maxAzimuthAngle = AZIMUTH[v].max;
  controls.minDistance = 2;
  controls.maxDistance = ZOOM_MAX[v];
  if (v === "top") {
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI / 2;
  } else {
    controls.minPolarAngle = Math.PI / 4;
    controls.maxPolarAngle = Math.PI / 2;
  }
}

// ─── UI-only labels (do not affect 3D) ────────────────────────────────────────
const ANGLE_LABELS: Record<ViewKey, string> = {
  front: "Front View",
  back: "Back View",
  top: "Independent View",
};

const VIEW_ORDER: ViewKey[] = ["front", "back", "top"];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Project2() {
  const [view, setView] = useState<ViewKey>("front");
  const [showInfo, setShowInfo] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const frameRef = useRef<number>(0);
  const clockRef = useRef(new THREE.Clock());

  const animating = useRef(false);
  const elapsed = useRef(0);
  const fromPos = useRef(new THREE.Vector3());
  const destPos = useRef(new THREE.Vector3());
  const prevView = useRef<ViewKey | null>(null);
  const fromView = useRef<ViewKey | null>(null);
  const fromQuat = useRef(new THREE.Quaternion());
  const destQuat = useRef(new THREE.Quaternion());

  const viewRef = useRef<ViewKey>("front");

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  // ──────────── THREE.JS SETUP — UNCHANGED FROM YOUR ORIGINAL ────────────
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const W = container.clientWidth;
    const H = container.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // ── Procedural sky ────────────────────────────────────────────────────────
    const sky = new Sky();
    sky.scale.setScalar(450_000);
    scene.add(sky);

    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value       = 4;
    skyUniforms["rayleigh"].value        = 0.8;
    skyUniforms["mieCoefficient"].value  = 0.004;
    skyUniforms["mieDirectionalG"].value = 0.85;

    const sun = new THREE.Vector3();
    const sunPhi   = THREE.MathUtils.degToRad(75);
    const sunTheta = THREE.MathUtils.degToRad(195);
    sun.setFromSphericalCoords(1, sunPhi, sunTheta);
    skyUniforms["sunPosition"].value.copy(sun);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
    camera.position.copy(VIEWS.front.position);
    camera.lookAt(TARGET);
    cameraRef.current = camera;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = 0.8;
    controls.zoomSpeed = 1.2;
    controls.panSpeed = 0.8;
    controls.target.copy(TARGET);
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.PAN,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    applyLimits(controls, "front");
    controls.update();
    controlsRef.current = controls;
    prevView.current = "front";

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfff4e0, 2.5);
    key.position.copy(sun.clone().multiplyScalar(50));
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far  = 50;
    key.shadow.camera.left   = -15;
    key.shadow.camera.right  =  15;
    key.shadow.camera.top    =  15;
    key.shadow.camera.bottom = -15;
    scene.add(key);

    const fill1 = new THREE.DirectionalLight(0xc8e0ff, 1.2);
    fill1.position.set(-8, 10, -8);
    scene.add(fill1);

    const fill2 = new THREE.DirectionalLight(0xffffff, 1.0);
    fill2.position.set(0, 5, 10);
    scene.add(fill2);

    const hemi = new THREE.HemisphereLight(0x9ecfff, 0x6b8c5a, 0.6);
    scene.add(hemi);

    // Load the model
    const draco = new DRACOLoader();
    draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    loader.load(
      "/1.glb",
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(1, 1, 1);
        model.position.set(0, 0, 0);
        model.rotation.set(0, 0, 0);
        model.updateMatrixWorld(true);

        const box    = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size   = box.getSize(new THREE.Vector3());
        const scale  = 12 / Math.max(size.x, size.y, size.z);

        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

        model.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow    = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;

          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((mat) => {
            if (!(mat instanceof THREE.MeshStandardMaterial)) return;
            if (mat.map)         mat.map.colorSpace         = THREE.SRGBColorSpace;
            if (mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
            mat.polygonOffset       = true;
            mat.polygonOffsetFactor = 2;
            mat.polygonOffsetUnits  = 4;
            if (mat.transparent || mat.opacity < 1) {
              mat.depthWrite = false;
            }
            mat.needsUpdate = true;
          });
        });

        scene.add(model);
        setIsLoading(false);
      },
      undefined,
      (err) => {
        console.error(err);
        setError("Failed to load model");
        setIsLoading(false);
      }
    );

    // Resize handler
    const onResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation loop
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      const delta = clockRef.current.getDelta();
      const ctrl  = controlsRef.current!;
      const cam   = cameraRef.current!;
      const currentView = viewRef.current;

      if (prevView.current !== currentView) {
        fromView.current = prevView.current;
        fromPos.current.copy(cam.position);
        fromQuat.current.copy(cam.quaternion);

        if (currentView === "top") {
          const zSign = cam.position.z >= 0 ? 1 : -1;
          destPos.current.set(0, 14, zSign * 0.001);
        } else {
          destPos.current.copy(VIEWS[currentView].position);
        }

        const scratchCam = cam.clone();
        scratchCam.position.copy(destPos.current);
        scratchCam.lookAt(TARGET);
        destQuat.current.copy(scratchCam.quaternion);

        prevView.current  = currentView;
        elapsed.current   = 0;
        animating.current = true;
        ctrl.enabled      = false;
        applyLimits(ctrl, currentView);
      }

      if (animating.current) {
        elapsed.current = Math.min(elapsed.current + delta, TRANSITION_DURATION);
        const raw = elapsed.current / TRANSITION_DURATION;
        const t   = easeInOutCubic(raw);

        const fromViewVal = fromView.current;
        const toView = currentView;

        const isFrontToTop = fromViewVal === "front" && toView === "top";
        const isTopToFront = fromViewVal === "top"   && toView === "front";
        const isBackToTop  = fromViewVal === "back"  && toView === "top";
        const isTopToBack  = fromViewVal === "top"   && toView === "back";

        if (isFrontToTop || isTopToFront || isBackToTop || isTopToBack) {
          cam.position.lerpVectors(fromPos.current, destPos.current, t);
          cam.lookAt(TARGET);
          ctrl.target.copy(TARGET);
        } else {
          const fromOff = fromPos.current.clone().sub(TARGET);
          const toOff   = destPos.current.clone().sub(TARGET);
          const fromDir = fromOff.clone().normalize();
          const toDir   = toOff.clone().normalize();
          const fromR   = fromOff.length();
          const toR     = toOff.length();

          const fromDirQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), fromDir);
          const toDirQ   = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), toDir);
          const slerpedDirQ = fromDirQ.clone().slerp(toDirQ, t);
          const arcDir = new THREE.Vector3(0, 0, 1).applyQuaternion(slerpedDirQ);

          const arcLift = Math.sin(raw * Math.PI) * Math.max(fromR, toR) * 0.18;
          const radius  = THREE.MathUtils.lerp(fromR, toR, t) + arcLift;

          cam.position.copy(TARGET).addScaledVector(arcDir, radius);

          const isFrontBack =
            (fromView.current === "front" || fromView.current === "back") &&
            (toView === "front" || toView === "back");

          if (isFrontBack) {
            cam.lookAt(TARGET);
          } else {
            cam.quaternion.slerpQuaternions(fromQuat.current, destQuat.current, t);
          }

          ctrl.target.copy(TARGET);
        }

        if (raw >= 1) {
          cam.position.copy(destPos.current);
          cam.lookAt(TARGET);
          animating.current = false;
          ctrl.target.copy(TARGET);
          ctrl.update();
          ctrl.enabled = true;
        }
      } else {
        ctrl.update();
      }

      renderer.render(scene, cam);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // ──────────── DREAMWALK UI ONLY (JSX + inline CSS) ────────────
  return (
    <>
      <style>{`
        :root {
          --glass-opacity: 0.85;
          --glass-blur: 24px;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #e8ecef;
          color: #111;
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          -khtml-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          overflow: hidden;
        }

        .info-card p, .info-card h2 {
          -webkit-user-select: text;
          user-select: text;
        }

        .fullscreen-wrapper {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          overflow: hidden;
        }

        .canvas-container {
          position: absolute;
          inset: 0;
          z-index: 1;
        }

        .loading-screen {
          position: fixed;
          inset: 0;
          background: #e8ecef;
          z-index: 999;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          transition: opacity 0.5s ease, visibility 0.5s ease;
        }
        .loading-screen.hidden { opacity: 0; visibility: hidden; }

        .loading-text {
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -0.5px;
          margin-bottom: 24px;
          color: #111;
        }

        .progress-container {
          width: 300px;
          height: 8px;
          background: rgba(0,0,0,0.1);
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 12px;
        }

        .progress-bar {
          height: 100%;
          background: #111;
          transition: width 0.3s ease;
        }

        .progress-percent {
          font-size: 0.85rem;
          color: #555;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }

        .ui-layer {
          position: absolute;
          inset: 0;
          z-index: 10;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          padding: 120px 0 140px 0;
          opacity: 0;
          transition: opacity 1s ease 0.3s;
        }
        .ui-layer.visible { opacity: 1; }

        .interactive { pointer-events: auto; }

        .header-area {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          width: 100%;
        }

        .header-left {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          margin-left: 60px;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          color: #333;
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 12px;
          transition: color 0.2s ease;
        }
        .back-link:hover { color: #000; }

        .project-title {
          font-size: 2.75rem;
          font-weight: 800;
          letter-spacing: -1px;
          color: #111;
          line-height: 1.1;
        }

        .project-subtitle {
          font-size: 1.05rem;
          color: #444;
          font-weight: 500;
          margin-top: 6px;
        }

        .info-card {
          position: absolute;
          top: calc(100% + 12px);
          left: 0;
          background: rgba(255, 255, 255, var(--glass-opacity));
          backdrop-filter: blur(var(--glass-blur));
          -webkit-backdrop-filter: blur(var(--glass-blur));
          border: 1px solid rgba(255, 255, 255, 0.6);
          border-radius: 24px;
          padding: clamp(20px, 3vh, 36px);
          width: 100%;
          max-width: clamp(320px, 35vw, 460px);
          height: fit-content;
          max-height: calc(100vh - 280px);
          overflow-y: auto;
          box-shadow: 0 24px 48px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0,0,0,0.04);
          opacity: 0;
          transform: translateY(-14px) scale(0.98);
          pointer-events: none;
          transition: opacity 0.3s ease, transform 0.3s cubic-bezier(0.32, 0.72, 0, 1);
          z-index: 35;
        }
        .info-card.open {
          opacity: 1;
          transform: translateY(0) scale(1);
          pointer-events: auto;
        }

        .info-card::-webkit-scrollbar { width: 4px; }
        .info-card::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          margin-block: 24px;
        }
        .info-card::-webkit-scrollbar-thumb {
          background: rgba(17, 17, 17, 0.25);
          border-radius: 10px;
        }
        .info-card::-webkit-scrollbar-thumb:hover {
          background: rgba(17, 17, 17, 0.6);
        }

        .mobile-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: clamp(12px, 2vh, 18px);
        }
        .mobile-card-header h2 {
          font-size: clamp(1.1rem, 2vh, 1.25rem);
          font-weight: 800;
          color: #111;
          letter-spacing: -0.5px;
          margin: 0;
        }

        .info-card p {
          font-size: clamp(0.85rem, 1.5vh, 1rem);
          line-height: 1.6;
          color: #333;
          margin-bottom: clamp(10px, 1.5vh, 16px);
          font-weight: 400;
        }
        .info-card p:last-child { margin-bottom: 0; }

        .view-panel {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          margin-left: auto;
          margin-right: 60px;
          padding: 16px 12px;
          border-radius: 26px;
          background: rgba(255, 255, 255, 0.08);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.25);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
          z-index: 30;
        }

        .view-panel-title {
          color: #222;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-shadow: 0 1px 6px rgba(255, 255, 255, 0.6);
        }

        .view-panel-list {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }

        .view-circle-btn {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 255, 255, 0.6);
          background: rgba(255, 255, 255, 0.85);
          color: #222;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
          transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
        }
        .view-circle-btn svg { width: 22px; height: 22px; }
        .view-circle-btn:hover,
        .view-circle-btn:focus-visible {
          background: #111;
          color: #fff;
          border-color: #111;
          transform: scale(1.08);
        }
        .view-circle-btn.selected {
          background: #111;
          color: #fff;
          border-color: #111;
        }

        .view-circle-label {
          position: absolute;
          right: calc(100% + 14px);
          top: 50%;
          transform: translateY(-50%);
          white-space: nowrap;
          background: rgba(17, 17, 17, 0.9);
          color: #fff;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 7px 14px;
          border-radius: 100px;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease;
        }
        .view-circle-btn:hover .view-circle-label,
        .view-circle-btn:focus-visible .view-circle-label {
          opacity: 1;
        }

        .mobile-info-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.5);
          padding: 12px 20px;
          border-radius: 100px;
          font-family: inherit;
          font-weight: 700;
          font-size: 0.85rem;
          color: #111;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          cursor: pointer;
          transition: background 0.2s ease;
          margin-top: 18px;
        }
        .mobile-info-btn:hover { background: rgba(255, 255, 255, 1); }

        .close-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: #f3f4f6;
          color: #111;
          font-size: 1.2rem;
          cursor: pointer;
          flex-shrink: 0;
        }

        .mobile-overlay {
          display: block;
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.18);
          z-index: 34;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.4s ease;
        }
        .mobile-overlay.open { opacity: 1; pointer-events: auto; }

        @media (max-width: 1024px) {
          .ui-layer { padding: 112px 0 120px 0; }
          .header-left { margin-left: 30px; }
          .view-panel { margin-right: 30px; }
          .project-title { font-size: 2.2rem; }
        }

        @media (max-width: 768px) {
          .ui-layer { padding: 96px 0 20px 0; justify-content: space-between; }
          .header-left { margin-left: 20px; }
          .project-title { font-size: 1.8rem; }
          .project-subtitle { font-size: 0.9rem; }
          .header-area { position: relative; gap: 12px; }

          .view-panel {
            position: absolute;
            top: 0; right: 0;
            margin-left: 0; margin-right: 0;
            padding: 12px 8px;
            gap: 8px;
          }
          .view-panel-title { font-size: 0.58rem; }
          .view-panel-list { gap: 10px; }
          .view-circle-btn { width: 44px; height: 44px; }
          .view-circle-btn svg { width: 18px; height: 18px; }

          .mobile-info-btn {
            position: absolute;
            top: 54px; right: 0;
            padding: 10px 18px;
            font-size: 0.85rem;
          }

          .info-card {
            position: fixed;
            bottom: 0; left: 0; right: 0;
            max-width: 100%;
            margin: 0;
            border-radius: 32px 32px 0 0;
            padding: 32px 24px max(32px, env(safe-area-inset-bottom));
            z-index: 50;
            background: rgba(255, 255, 255, 0.98);
            transform: translateY(100%);
            transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
            max-height: 85vh;
            overflow-y: auto;
          }
          .info-card.open { transform: translateY(0); }
        }
      `}</style>

      <div className={`loading-screen ${!isLoading ? "hidden" : ""}`}>
        <div className="loading-text">Preparing Models</div>
        <div className="progress-container">
          <div className="progress-bar" style={{ width: "100%" }} />
        </div>
        <div className="progress-percent">Loading 3D Assets...</div>
      </div>

      {error && (
        <div className="error-message" style={{
          position: "fixed", zIndex: 1000, top: "50%", left: "50%",
          transform: "translate(-50%, -50%)", background: "#ff4444",
          color: "#fff", padding: "20px 40px", borderRadius: "8px"
        }}>
          ⚠️ {error}
        </div>
      )}

      <div className="fullscreen-wrapper">
        <div className="canvas-container" ref={mountRef} />

        <div className={`ui-layer ${!isLoading ? "visible" : ""}`}>
          <div className="header-area">
            <div className="header-left interactive">
              <Link href="/projects" className="back-link">
                <span>←</span> Back
              </Link>
              <h1 className="project-title">NOVA Villa</h1>
              <div className="project-subtitle">
                SKS Groups — Residential Construction
              </div>

              <button
                className="mobile-info-btn interactive"
                onClick={() => setShowInfo(true)}
              >
                View Details
              </button>

              <div
                className={`mobile-overlay interactive ${showInfo ? "open" : ""}`}
                onClick={() => setShowInfo(false)}
              />

              <div className={`info-card interactive ${showInfo ? "open" : ""}`}>
                <div className="mobile-card-header">
                  <h2>Overview</h2>
                  <button
                    className="close-btn interactive"
                    onClick={() => setShowInfo(false)}
                  >
                    ✕
                  </button>
                </div>
                <p>
                  A thoughtfully planned villa on a challenging site, balancing
                  spatial efficiency with Vastu-aligned design and a refined
                  architectural expression.
                </p>
                <p>
                  A well-defined 2-bedroom layout ensures comfort, openness, and
                  efficient use of space throughout.
                </p>
              </div>
            </div>

            <div className="view-panel interactive">
              <div className="view-panel-title">Choose a View</div>
              <div className="view-panel-list">
                {VIEW_ORDER.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`view-circle-btn ${view === mode ? "selected" : ""}`}
                    onClick={() => setView(mode)}
                    aria-label={ANGLE_LABELS[mode]}
                  >
                    <span className="view-circle-icon">
                      {mode === "front" && (
                        <svg viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="3" fill="currentColor" />
                          <path d="M12 3v4M12 17v4M3 12h4M17 12h4"
                            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                      )}
                      {mode === "back" && (
                        <svg viewBox="0 0 24 24" fill="none">
                          <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z"
                            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                          <path d="M4 8.5 12 13l8-4.5"
                            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                          <path d="M12 13v7" stroke="currentColor" strokeWidth="1.8" />
                        </svg>
                      )}
                      {mode === "top" && (
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="3" width="7" height="7" rx="1.4"
                            stroke="currentColor" strokeWidth="1.8" />
                          <rect x="14" y="3" width="7" height="7" rx="1.4"
                            stroke="currentColor" strokeWidth="1.8" />
                          <rect x="3" y="14" width="7" height="7" rx="1.4"
                            stroke="currentColor" strokeWidth="1.8" />
                          <rect x="14" y="14" width="7" height="7" rx="1.4"
                            stroke="currentColor" strokeWidth="1.8" />
                        </svg>
                      )}
                    </span>
                    <span className="view-circle-label">{ANGLE_LABELS[mode]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}