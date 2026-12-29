"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";

// ─── Camera Views ─────────────────────────────────────────────────────────────
const VIEWS = {
  interior: {
    position: new THREE.Vector3(0.691, 6.085, -0.8),
    target: new THREE.Vector3(0.00, 4.44, 0.00),
  },
  counter: {
    position: new THREE.Vector3(2.80, 7.20, 8.50),
    target: new THREE.Vector3(0.00, 1.60, 0.00),
  },
  overview: {
    position: new THREE.Vector3(0, 27, 6),
    target: new THREE.Vector3(0, 0, -2)
  },
};

type ViewKey = keyof typeof VIEWS;

// ─── Per-View Orbit Constraints ────────────────────────────────────────────────
const VIEW_CONSTRAINTS = {
  interior: {
    minDistance: 0.5,
    maxDistance: 2.5,
    minAzimuthAngle: -Infinity,
    maxAzimuthAngle: Infinity,
    minPolarAngle: 0.1,
    maxPolarAngle: Math.PI / 1.8,
  },
  counter: {
    minDistance: 0.5,
    maxDistance: Math.sqrt(Math.pow(2.80, 2) + Math.pow(8.50, 2) + Math.pow(7.20 - 1.60, 2)),
    minAzimuthAngle: -Math.PI / 2,
    maxAzimuthAngle: Math.atan2(2.80, 8.50),
    minPolarAngle: 0.1,
    maxPolarAngle: Math.PI / 1.8,
  },
  overview: {
    minDistance: 2.0,
    maxDistance: 60.0,
    minAzimuthAngle: -Infinity,
    maxAzimuthAngle: Infinity,
    minPolarAngle: 0.0,
    maxPolarAngle: Math.PI / 2.08,
  },
} as const;

// ─── Easing ───────────────────────────────────────────────────────────────────
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const TRANSITION_DURATION = 1.2;

function applyLimits(controls: OrbitControls, v: ViewKey) {
  const c = VIEW_CONSTRAINTS[v];
  controls.minDistance = c.minDistance;
  controls.maxDistance = c.maxDistance;
  controls.minAzimuthAngle = c.minAzimuthAngle;
  controls.maxAzimuthAngle = c.maxAzimuthAngle;
  controls.minPolarAngle = c.minPolarAngle;
  controls.maxPolarAngle = c.maxPolarAngle;
}

// ─── Create a beautiful procedural wood floor texture ─────────────────────────
function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  
  ctx.fillStyle = "#c9a87b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  const numPlanks = 12;
  const plankWidth = canvas.width / numPlanks;
  
  for (let i = 0; i <= numPlanks; i++) {
    const x = i * plankWidth;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.strokeStyle = "#a07d52";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  
  for (let p = 0; p < numPlanks; p++) {
    const startX = p * plankWidth + 10;
    const endX = (p + 1) * plankWidth - 10;
    
    for (let g = 0; g < 8; g++) {
      ctx.beginPath();
      const y = 50 + g * 120 + Math.random() * 40;
      ctx.moveTo(startX + Math.random() * 20, y);
      
      for (let seg = 0; seg < 5; seg++) {
        const x = startX + (seg / 4) * (endX - startX) + Math.random() * 15;
        const yOffset = Math.sin(seg * Math.PI) * 8 + Math.random() * 6;
        ctx.lineTo(x, y + yOffset);
      }
      
      ctx.strokeStyle = `rgba(90, 60, 30, ${0.2 + Math.random() * 0.2})`;
      ctx.lineWidth = 1.5 + Math.random() * 2;
      ctx.stroke();
    }
    
    for (let k = 0; k < 3; k++) {
      const knotX = startX + Math.random() * (endX - startX);
      const knotY = 100 + Math.random() * 800;
      ctx.beginPath();
      ctx.ellipse(knotX, knotY, 12, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#8b6946";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(knotX, knotY, 6, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#6b4e30";
      ctx.fill();
    }
  }
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 15;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i+1] = Math.min(255, Math.max(0, data[i+1] + noise * 0.8));
    data[i+2] = Math.min(255, Math.max(0, data[i+2] + noise * 0.5));
  }
  ctx.putImageData(imageData, 0, 0);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.needsUpdate = true;
  
  return texture;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Project3() {
  const [view, setView] = useState<ViewKey>("interior");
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
  const fromQuat = useRef(new THREE.Quaternion());
  const destQuat = useRef(new THREE.Quaternion());
  const fromTarget = useRef(new THREE.Vector3());
  const destTarget = useRef(new THREE.Vector3());
  const viewRef = useRef<ViewKey>("interior");

  useEffect(() => { viewRef.current = view; }, [view]);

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
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // ── Procedural Sky ────────────────────────────────────────────────────────
    const sky = new Sky();
    sky.scale.setScalar(450_000);
    scene.add(sky);

    const skyUniforms = sky.material.uniforms;
    skyUniforms["turbidity"].value = 8.0;
    skyUniforms["rayleigh"].value = 0.6;
    skyUniforms["mieCoefficient"].value = 0.015;
    skyUniforms["mieDirectionalG"].value = 0.92;

    const sun = new THREE.Vector3();
    const sunPhi = THREE.MathUtils.degToRad(70);
    const sunTheta = THREE.MathUtils.degToRad(220);
    sun.setFromSphericalCoords(1, sunPhi, sunTheta);
    skyUniforms["sunPosition"].value.copy(sun);

    // ── Camera ────────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 150);
    camera.position.copy(VIEWS.interior.position);
    camera.lookAt(VIEWS.interior.target);
    cameraRef.current = camera;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.55;
    controls.zoomSpeed = 0.8;
    controls.panSpeed = 0.7;
    controls.target.copy(VIEWS.interior.target);
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.PAN,
      RIGHT: THREE.MOUSE.PAN,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    applyLimits(controls, "interior");
    controls.update();
    controlsRef.current = controls;
    prevView.current = "interior";

    // ── Lights ────────────────────────────────────────────────────────────────
    const ambient = new THREE.AmbientLight(0xffeedd, 1.2);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffe8c0, 2.5);
    key.position.copy(sun.clone().multiplyScalar(50));
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 80;
    key.shadow.camera.left = -20;
    key.shadow.camera.right = 20;
    key.shadow.camera.top = 20;
    key.shadow.camera.bottom = -20;
    scene.add(key);

    const fill1 = new THREE.DirectionalLight(0xc8d8ff, 0.8);
    fill1.position.set(-8, 10, -8);
    scene.add(fill1);

    const fill2 = new THREE.DirectionalLight(0xffd8a0, 0.7);
    fill2.position.set(0, 5, 10);
    scene.add(fill2);

    const hemi = new THREE.HemisphereLight(0xffcc88, 0xc8a97e, 0.6);
    scene.add(hemi);

    // ── Floor texture ────────────────────────────────────────────────────────
    const floorTexture = createFloorTexture();
    floorTexture.wrapS = THREE.RepeatWrapping;
    floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(8, 8);
    
    const floorMaterial = new THREE.MeshStandardMaterial({
      map: floorTexture,
      roughness: 0.6,
      metalness: 0.05,
      color: 0xffffff,
      side: THREE.DoubleSide
    });
    
    const floorPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      floorMaterial
    );
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.y = -0.1;
    floorPlane.receiveShadow = true;
    scene.add(floorPlane);

    // ── Load model ────────────────────────────────────────────────────────────
    const draco = new DRACOLoader();
    draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    loader.load("/canteen.glb", (gltf) => {
      const model = gltf.scene;
      model.scale.set(1, 1, 1);
      model.position.set(0, 0, 0);
      model.rotation.set(0, 0, 0);
      model.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      const scale = 12 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

      model.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          if (!(mat instanceof THREE.MeshStandardMaterial)) return;
          if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
          if (mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          mat.polygonOffset = true;
          mat.polygonOffsetFactor = 2;
          mat.polygonOffsetUnits = 4;
          if (mat.transparent || mat.opacity < 1) mat.depthWrite = false;
          mat.needsUpdate = true;
        });
      });

      scene.add(model);

      const scaledBox = new THREE.Box3().setFromObject(model);
      const groundY = scaledBox.min.y;
      floorPlane.position.y = groundY - 0.05;
      floorPlane.scale.set(1, 1, 1);

      const ceilingY = scaledBox.max.y * 0.90;
      const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), ceilingY);

      model.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((mat) => {
          (mat as THREE.Material & { _clip?: THREE.Plane })._clip = clipPlane;
          mat.clippingPlanes = [clipPlane];
          mat.needsUpdate = true;
        });
      });

      setIsLoading(false);
    }, undefined, (err) => {
      console.error(err);
      setError("Failed to load model");
      setIsLoading(false);
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "p") return;
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      if (!cam || !ctrl) return;
      console.log(`position: new THREE.Vector3(${cam.position.x.toFixed(3)}, ${cam.position.y.toFixed(3)}, ${cam.position.z.toFixed(3)}),`);
      console.log(`target:   new THREE.Vector3(${ctrl.target.x.toFixed(3)}, ${ctrl.target.y.toFixed(3)}, ${ctrl.target.z.toFixed(3)}),`);
    };
    window.addEventListener("keydown", onKeyDown);

    const onResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      const delta = clockRef.current.getDelta();
      const ctrl = controlsRef.current!;
      const cam = cameraRef.current!;
      const cv = viewRef.current;

      if (prevView.current !== cv) {
        fromPos.current.copy(cam.position);
        fromQuat.current.copy(cam.quaternion);
        fromTarget.current.copy(ctrl.target);
        destPos.current.copy(VIEWS[cv].position);
        destTarget.current.copy(VIEWS[cv].target);
        const sc = cam.clone();
        sc.position.copy(destPos.current);
        sc.lookAt(destTarget.current);
        destQuat.current.copy(sc.quaternion);
        prevView.current = cv;
        elapsed.current = 0;
        animating.current = true;
        ctrl.enabled = false;
        applyLimits(ctrl, cv);

        sceneRef.current?.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((mat) => {
            const p = (mat as THREE.Material & { _clip?: THREE.Plane })._clip;
            if (!p) return;
            mat.clippingPlanes = cv === "interior" ? [p] : [];
            mat.needsUpdate = true;
          });
        });
      }

      if (animating.current) {
        elapsed.current = Math.min(elapsed.current + delta, TRANSITION_DURATION);
        const raw = elapsed.current / TRANSITION_DURATION;
        const t = easeInOutCubic(raw);
        cam.position.lerpVectors(fromPos.current, destPos.current, t);
        ctrl.target.copy(new THREE.Vector3().lerpVectors(fromTarget.current, destTarget.current, t));
        cam.quaternion.slerpQuaternions(fromQuat.current, destQuat.current, t);
        if (raw >= 1) {
          cam.position.copy(destPos.current);
          ctrl.target.copy(destTarget.current);
          cam.lookAt(destTarget.current);
          animating.current = false;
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
      window.removeEventListener("keydown", onKeyDown);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <>
      <style>{`
        @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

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
          overflow-x: hidden;
        }

        body::-webkit-scrollbar {
          width: 6px;
        }

        body::-webkit-scrollbar-track {
          background: #e8ecef;
        }

        body::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 3px;
        }

        .info-card p, .info-card h2, .contact-item, .mobile-contact-item, .mobile-contact-value {
          -webkit-user-select: text;
          user-select: text;
        }

        .page-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .viewport-wrapper {
          position: relative;
          width: 100%;
          height: 100vh;
          flex-shrink: 0;
          overflow: hidden;
        }

        .canvas-container {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: auto;
        }

        .canvas-container canvas {
          display: block;
          width: 100% !important;
          height: 100% !important;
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
        
        .loading-screen.hidden {
          opacity: 0;
          visibility: hidden;
        }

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
          padding: max(40px, env(safe-area-inset-top)) max(60px, env(safe-area-inset-right)) 140px max(60px, env(safe-area-inset-left));
          opacity: 0;
          transition: opacity 1s ease 0.3s;
        }
        
        .ui-layer.visible {
          opacity: 1;
        }

        .interactive {
          pointer-events: auto;
        }

        .header-area {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          width: 100%;
        }

        .header-left {
          display: flex;
          flex-direction: column;
        }

        .project-nav {
          display: flex;
          align-items: center;
          margin-bottom: 32px;
        }

        .project-nav-link {
          display: inline-flex;
          align-items: center;
          text-decoration: none;
          color: #000;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          background: transparent;
          padding: 0;
          border-radius: 0;
          border: none;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          transition: opacity 0.2s ease;
        }

        .project-nav-link:hover {
          background: transparent;
          color: #000;
          border-color: transparent;
          transform: none;
          box-shadow: none;
          opacity: 0.65;
        }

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
          padding-bottom: 18px;
        }

        .info-card-wrapper {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: auto;
          margin-bottom: 60px; 
          max-width: clamp(380px, 40vw, 520px);
          width: 100%;
        }

        .info-card {
          background: rgba(255, 255, 255, var(--glass-opacity)); 
          backdrop-filter: blur(var(--glass-blur));
          -webkit-backdrop-filter: blur(var(--glass-blur));
          border: 1px solid rgba(255, 255, 255, 0.6);
          border-radius: 24px;
          padding: clamp(24px, 3.5vh, 40px);
          width: 100%;
          height: fit-content;
          max-height: calc(100vh - 340px);
          overflow-y: auto;
          box-shadow: 0 24px 48px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0,0,0,0.04);
          transition: all 0.3s ease;
        }

        .info-card::-webkit-scrollbar {
          width: 4px;
        }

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
          margin-bottom: clamp(14px, 2vh, 20px);
        }

        .mobile-card-header h2 {
          font-size: clamp(1.2rem, 2vh, 1.4rem); 
          font-weight: 800; 
          color: #111;
          letter-spacing: -0.5px;
          margin: 0;
        }

        .info-card p {
          font-size: clamp(0.9rem, 1.5vh, 1.05rem); 
          line-height: 1.7;
          color: #333; 
          margin-bottom: clamp(12px, 1.5vh, 18px);
          font-weight: 400;
        }
        
        .info-card p:last-child { margin-bottom: 0; }
        .info-card strong { color: #111; font-weight: 700; }

        .project-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px 30px;
          margin-top: 16px;
          margin-bottom: 6px;
          padding-top: 16px;
          border-top: 1px solid rgba(0,0,0,0.08);
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .detail-key {
          font-size: 0.6rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #888;
        }

        .detail-value {
          font-size: 0.9rem;
          font-weight: 500;
          color: #111;
        }

        .contact-strip {
          display: flex;
          gap: 8px;
          width: 100%;
          max-width: clamp(380px, 40vw, 520px);
          margin-top: 2px;
        }

        .contact-item {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 12px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.80);
          backdrop-filter: blur(var(--glass-blur));
          -webkit-backdrop-filter: blur(var(--glass-blur));
          border: 1px solid rgba(255, 255, 255, 0.65);
          text-decoration: none;
          color: #111;
          transition: all 0.2s ease;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          min-width: 0;
        }

        .contact-item:hover {
          background: rgba(255, 255, 255, 0.97);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.10);
        }

        .contact-item .contact-icon-wrap {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: rgba(17, 17, 17, 0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #444;
          font-size: 0.7rem;
        }

        .contact-item .contact-icon-wrap.wa {
          background: rgba(37, 211, 102, 0.12);
          color: #18a84e;
        }

        .contact-item .contact-label {
          font-size: 0.5rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #999;
          line-height: 1;
        }

        .contact-item .contact-value {
          font-size: 0.7rem;
          font-weight: 600;
          color: #111;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .contact-item .contact-info {
          display: flex;
          flex-direction: column;
          gap: 1px;
          min-width: 0;
          flex: 1;
        }

        .nav-container {
          position: absolute;
          top: max(40px, env(safe-area-inset-top));
          right: max(60px, env(safe-area-inset-right));
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          z-index: 100;
        }

        .nav-pills {
          display: flex;
          gap: 6px;
          background: rgba(255, 255, 255, 0.45);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          padding: 6px;
          border-radius: 100px;
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 
            0 4px 24px rgba(0, 0, 0, 0.03),
            0 24px 50px rgba(0, 0, 0, 0.09),
            inset 0 1px 0 rgba(255, 255, 255, 0.45);
          transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
        }

        .pill-btn {
          background: transparent;
          border: none;
          color: #444;
          padding: 10px 24px;
          border-radius: 100px;
          font-size: 0.72rem;
          font-weight: 700; 
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.25, 1, 0.5, 1);
          white-space: nowrap;
        }

        .pill-btn:hover:not(.active) {
          color: #111;
          background: rgba(255, 255, 255, 0.5);
          transform: translateY(-1px);
        }

        .pill-btn.active {
          background: #111;
          color: #fff;
          box-shadow: 0 8px 24px rgba(17, 17, 17, 0.2);
        }

        .footer-spacer {
          flex-shrink: 0;
          height: 0;
        }

        .mobile-info-btn { display: none; }
        .close-btn { display: none; }
        .mobile-overlay { display: none; }
        .mobile-contact-strip { display: none; }

        @media (max-width: 1024px) {
          .ui-layer { padding: max(40px, env(safe-area-inset-top)) max(30px, env(safe-area-inset-right)) 120px max(30px, env(safe-area-inset-left)); }
          .project-title { font-size: 2.2rem; }
          .nav-container { right: max(30px, env(safe-area-inset-right)); top: max(30px, env(safe-area-inset-top)); }
          .info-card-wrapper { max-width: clamp(340px, 45vw, 440px); margin-bottom: 40px; }
        }

        @media (max-width: 768px) {
          .ui-layer { 
            padding: max(30px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left)); 
            justify-content: space-between; 
          }

          /* Header: title at top-left, View Details button at top-right */
          .header-area {
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            align-items: flex-start;
            width: 100%;
            padding: 0;
            gap: 0;
          }

          .header-left {
            flex: 1;
            min-width: 0;
            padding-right: 10px;
          }

          /* Back link - bigger font and more spacing */
          .project-nav {
            margin-bottom: 18px;
          }

          .project-nav-link {
            font-size: 0.85rem;
            font-weight: 700;
            letter-spacing: 0.05em;
            padding: 4px 0;
          }

          .project-title { 
            font-size: 2rem; 
            letter-spacing: -0.5px;
            margin-bottom: 8px;
          }

          .project-subtitle { 
            font-size: 0.9rem; 
            padding-bottom: 0;
            color: #666;
            font-weight: 500;
          }

          /* View Details button - top right */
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
            font-weight: 700;
            font-size: 0.8rem;
            color: #111;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            cursor: pointer;
            white-space: nowrap;
            margin-top: 2px;
            flex-shrink: 0;
            margin-left: 10px;
          }

          /* Nav pills: bottom center - hidden when info is open */
          .nav-container {
            position: fixed;
            bottom: max(60px, env(safe-area-inset-bottom));
            top: auto !important;
            left: 0 !important;
            right: 0 !important;
            transform: none !important;
            width: 100%;
            max-width: 100%;
            z-index: 200 !important;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 0 16px;
            pointer-events: auto !important;
            transition: opacity 0.3s ease, transform 0.3s ease;
          }

          /* Hide nav when info is open */
          .nav-container.hidden {
            opacity: 0;
            transform: translateY(20px);
            pointer-events: none !important;
          }

          .nav-pills {
            width: auto;
            max-width: 100%;
            min-width: auto;
            margin: 0;
            justify-content: center;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            padding: 8px 12px;
            gap: 6px;
            -webkit-overflow-scrolling: touch;
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(24px) saturate(180%);
            -webkit-backdrop-filter: blur(24px) saturate(180%);
            border-radius: 100px;
            border: 1px solid rgba(255, 255, 255, 0.5);
            box-shadow: 
              0 4px 24px rgba(0, 0, 0, 0.03),
              0 24px 50px rgba(0, 0, 0, 0.09);
            display: flex;
            flex-wrap: nowrap;
            flex-shrink: 1;
            min-width: 0;
          }
          
          .nav-pills::-webkit-scrollbar { display: none; }
          
          .pill-btn {
            scroll-snap-align: center;
            padding: 10px 16px; 
            font-size: 0.7rem;
            letter-spacing: 0.06em;
            white-space: nowrap;
            flex-shrink: 0;
            min-width: auto;
          }

          .info-card-wrapper { 
            max-width: 100%;
            margin-top: auto;
            margin-bottom: 100px;
            gap: 10px;
          }

          .mobile-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.3);
            backdrop-filter: blur(4px);
            -webkit-backdrop-filter: blur(4px);
            z-index: 40;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.4s ease;
          }
          .mobile-overlay.open {
            opacity: 1;
            pointer-events: auto;
          }

          .info-card {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            max-width: 100%;
            margin: 0;
            border-radius: 32px 32px 0 0;
            padding: 32px 24px max(32px, env(safe-area-inset-bottom));
            z-index: 50;
            background: rgba(255, 255, 255, 0.98); 
            transform: translateY(100%);
            transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
            max-height: 85vh; 
            border-bottom: none;
            overflow-y: auto; 
          }
          .info-card.open {
            transform: translateY(0);
          }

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
          }

          .contact-strip {
            display: none;
          }

          .mobile-contact-strip {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 18px;
            padding-top: 16px;
            border-top: 1px solid rgba(0,0,0,0.08);
            margin-bottom: 20px; 
          }

          .mobile-contact-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            border-radius: 14px;
            background: #f5f5f5;
            text-decoration: none;
            color: #111;
            -webkit-user-select: text;
            user-select: text;
            transition: background 0.2s ease;
          }

          .mobile-contact-item:active {
            background: #ebebeb;
          }

          .mobile-contact-icon-wrap {
            width: 36px;
            height: 36px;
            border-radius: 10px;
            background: rgba(0,0,0,0.06);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            color: #333;
            font-size: 0.85rem;
          }

          .mobile-contact-icon-wrap.wa {
            background: rgba(37, 211, 102, 0.12);
            color: #18a84e;
          }

          .mobile-contact-info {
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          .mobile-contact-label {
            font-size: 0.55rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.07em;
            color: #999;
          }

          .mobile-contact-value {
            font-size: 0.85rem;
            font-weight: 600;
            color: #111;
          }
        }
      `}</style>

      {/* Loading Screen */}
      <div className={`loading-screen ${!isLoading ? "hidden" : ""}`}>
        <div className="loading-text">Preparing Models</div>
        <div className="progress-container">
          <div className="progress-bar" style={{ width: "100%" }}></div>
        </div>
        <div className="progress-percent">Loading 3D Assets...</div>
      </div>

      {error && <div className="error-message" style={{position: 'fixed', zIndex: 1000, top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: '#ff4444', color: '#fff', padding: '20px 40px', borderRadius: '8px'}}>⚠️ {error}</div>}

      <div className="page-container">
        <div className="viewport-wrapper">
          <div className="canvas-container" ref={mountRef} />

          <div className={`ui-layer ${!isLoading ? "visible" : ""}`}>
            <div className="header-area interactive">
              <div className="header-left">
                <div className="project-nav">
                  <Link href="/projects" className="project-nav-link">
                    &larr; Back to Projects
                  </Link>
                </div>
                <h1 className="project-title">Modern Canteen</h1>
                <div className="project-subtitle">SKS Groups — Hospital Renovation</div>
              </div>

              <button
                className="mobile-info-btn interactive"
                onClick={() => setShowInfo(true)}
              >
                View Details
              </button>
            </div>

            <div
              className={`mobile-overlay interactive ${showInfo ? "open" : ""}`}
              onClick={() => setShowInfo(false)}
            />

            <div className="info-card-wrapper">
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
                  Delivered within a live hospital environment, this project required precise execution without disruption.
                </p>
                <p>
                  Underutilized spaces were transformed into a functional canteen, meeting a critical need efficiently.
                </p>

                <div className="project-details-grid">
                  <div className="detail-item">
                    <span className="detail-key">Type</span>
                    <span className="detail-value">Renovation</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-key">Year</span>
                    <span className="detail-value">2025</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-key">Status</span>
                    <span className="detail-value">Completed</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-key">Location</span>
                    <span className="detail-value">Chennai, IN</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-key">Area</span>
                    <span className="detail-value">-</span>
                  </div>
                </div>

                <div className="mobile-contact-strip">
                  <a href="tel:+919876543210" className="mobile-contact-item">
                    <span className="mobile-contact-icon-wrap">
                      <i className="fas fa-phone-alt"></i>
                    </span>
                    <span className="mobile-contact-info">
                      <span className="mobile-contact-label">Call</span>
                      <span className="mobile-contact-value">+91 98765 43210</span>
                    </span>
                  </a>
                  <a href="mailto:hello@sksgroups.in" className="mobile-contact-item">
                    <span className="mobile-contact-icon-wrap">
                      <i className="fas fa-envelope"></i>
                    </span>
                    <span className="mobile-contact-info">
                      <span className="mobile-contact-label">Email</span>
                      <span className="mobile-contact-value">hello@sksgroups.in</span>
                    </span>
                  </a>
                  <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="mobile-contact-item">
                    <span className="mobile-contact-icon-wrap wa">
                      <i className="fab fa-whatsapp"></i>
                    </span>
                    <span className="mobile-contact-info">
                      <span className="mobile-contact-label">WhatsApp</span>
                      <span className="mobile-contact-value">Chat with us</span>
                    </span>
                  </a>
                </div>
              </div>

              <div className="contact-strip interactive">
                <a href="tel:+919876543210" className="contact-item">
                  <span className="contact-icon-wrap">
                    <i className="fas fa-phone-alt"></i>
                  </span>
                  <span className="contact-info">
                    <span className="contact-label">Call</span>
                    <span className="contact-value">+91 98765 43210</span>
                  </span>
                </a>
                <a href="mailto:hello@sksgroups.in" className="contact-item">
                  <span className="contact-icon-wrap">
                    <i className="fas fa-envelope"></i>
                  </span>
                  <span className="contact-info">
                    <span className="contact-label">Email</span>
                    <span className="contact-value">hello@sksgroups.in</span>
                  </span>
                </a>
                <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="contact-item">
                  <span className="contact-icon-wrap wa">
                    <i className="fab fa-whatsapp"></i>
                  </span>
                  <span className="contact-info">
                    <span className="contact-label">WhatsApp</span>
                    <span className="contact-value">+91 98765 43210</span>
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Toggle buttons - with hidden class when info is open */}
          <div className={`nav-container interactive ${showInfo ? "hidden" : ""}`}>
            <div className="nav-pills">
              {(Object.keys(VIEWS) as ViewKey[]).map((viewName) => (
                <button
                  key={viewName}
                  className={`pill-btn ${view === viewName ? "active" : ""}`}
                  onClick={() => setView(viewName)}
                >
                  {viewName === "interior" ? "Interior" : viewName === "counter" ? "Counter View" : "Overview"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-spacer" />
      </div>
    </>
  );
}