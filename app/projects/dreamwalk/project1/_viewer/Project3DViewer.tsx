// app/projects/project4/_viewer/Project3DViewer.tsx
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import type {
  AngleMode,
  Project3DConfig,
  RoomConfig,
  ViewLimitsConfig,
} from "./three-project";
import InteractiveFloorPlan from "./InteractiveFloorPlan";
import "./viewer.css";

type Props = {
  project: Project3DConfig;
};

const MAX_CACHED_MODELS = 3;

const BASE_FOV = 75;

const REFERENCE_ASPECT = 1.6;

const ANGLE_LABELS: Record<AngleMode, string> = {
  starting: "Starting Position",
  overview: "Overview",
  angle1: "Angle 1",
  angle2: "Angle 2",
};

const ANGLE_MODES: AngleMode[] = ["starting", "overview", "angle1", "angle2"];

const ANGLE_ICONS: Record<AngleMode, ReactElement> = {
  starting: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="3" fill="currentColor" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  overview: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="7" height="7" rx="1.4" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="3" width="7" height="7" rx="1.4" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="14" width="7" height="7" rx="1.4" stroke="currentColor" strokeWidth="1.8" />
      <rect x="14" y="14" width="7" height="7" rx="1.4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  angle1: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M4 8.5 12 13l8-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 13v7" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  angle2: (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 4v4M12 16v4M4 12h4M16 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="2.2" fill="currentColor" />
    </svg>
  ),
};

const HOTSPOT_OVERVIEW_REF_DISTANCE = 4;

function toVector3(value: [number, number, number]) {
  return new THREE.Vector3(value[0], value[1], value[2]);
}

function computeAdaptiveFov(aspect: number) {
  if (!Number.isFinite(aspect) || aspect <= 0) return BASE_FOV;

  const baseV = THREE.MathUtils.degToRad(BASE_FOV);
  const refH = 2 * Math.atan(Math.tan(baseV / 2) * REFERENCE_ASPECT);
  const adaptiveV = 2 * Math.atan(Math.tan(refH / 2) / aspect);
  let fovDeg = THREE.MathUtils.radToDeg(adaptiveV);
  fovDeg = THREE.MathUtils.clamp(fovDeg, 50, 120);
  return fovDeg;
}

// ─── MOBILE HANDLING ─────────────────────────────────────────────────────────
// Mobile zoom is handled entirely in CSS (see viewer.css). The camera math
// here is identical on every device — no aspect-based distance change, no
// branch that could ever alter the desktop render.
function pullCameraInForPortrait(
  position: THREE.Vector3,
  _target: THREE.Vector3,
): THREE.Vector3 {
  return position.clone();
}

function scheduleIdle(fn: () => void) {
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    (window as any).requestIdleCallback(fn, { timeout: 1500 });
  } else {
    globalThis.setTimeout(fn, 300);
  }
}

let viewerSessionId = 0;

function readAngleMode(ref: React.RefObject<AngleMode>): AngleMode {
  return ref.current as AngleMode;
}

function applyLimits(controls: OrbitControls, room: RoomConfig, mode: AngleMode) {
  if (!room.cameras || !room.controls) return;

  if (mode === "overview") {
    controls.enabled = true;
    controls.enableRotate = true;
    controls.enablePan = room.controls.overviewEnablePan;
    controls.enableZoom = true;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    const zoom = room.cameras.overview.zoom;
    controls.minDistance = zoom.minDistance;
    controls.maxDistance = zoom.maxDistance;
    controls.zoomSpeed = room.controls.zoomSpeed * room.controls.scrollSensitivity;

    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0;
    controls.maxPolarAngle = Math.PI;
    return;
  }

  controls.enabled = false;
  controls.enableRotate = false;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = false;
}

type FadeMaterialState = {
  transparent: boolean;
  opacity: number;
  depthWrite: boolean;
};

const fadeMaterialState = new WeakMap<THREE.Material, FadeMaterialState>();

const closeBitmapLike = (value: unknown, closedImages: Set<object>) => {
  if (!value || typeof value !== "object" || closedImages.has(value as object)) {
    return;
  }
  const maybeBitmap = value as { close?: () => void };
  if (typeof maybeBitmap.close === "function") {
    maybeBitmap.close();
    closedImages.add(value as object);
  }
};

const disposeTexture = (
  texture: THREE.Texture,
  disposedTextures: Set<THREE.Texture>,
  closedImages: Set<object>,
) => {
  if (disposedTextures.has(texture)) return;
  const sourceData = texture.source?.data;
  if (Array.isArray(sourceData)) {
    sourceData.forEach((item) => closeBitmapLike(item, closedImages));
  } else {
    closeBitmapLike(sourceData, closedImages);
  }
  closeBitmapLike(texture.image, closedImages);
  texture.dispose();
  disposedTextures.add(texture);
};

const disposeMaterial = (
  material: THREE.Material,
  disposedTextures: Set<THREE.Texture>,
  closedImages: Set<object>,
) => {
  Object.values(material).forEach((value) => {
    if (value instanceof THREE.Texture) {
      disposeTexture(value, disposedTextures, closedImages);
    } else if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item instanceof THREE.Texture) {
          disposeTexture(item, disposedTextures, closedImages);
        }
      });
    }
  });

  if (material instanceof THREE.ShaderMaterial) {
    Object.values(material.uniforms).forEach((uniform) => {
      const value = (uniform as { value?: unknown })?.value;
      if (value instanceof THREE.Texture) {
        disposeTexture(value, disposedTextures, closedImages);
      } else if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item instanceof THREE.Texture) {
            disposeTexture(item, disposedTextures, closedImages);
          }
        });
      }
    });
  }

  fadeMaterialState.delete(material);
  material.dispose();
};

const disposeModel = (model: THREE.Object3D) => {
  const disposedTextures = new Set<THREE.Texture>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedSkeletons = new Set<THREE.Skeleton>();
  const closedImages = new Set<object>();

  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;

    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      mesh.geometry.dispose();
      disposedGeometries.add(mesh.geometry);
    }

    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];

    materials.forEach((material) => {
      if (!material || disposedMaterials.has(material)) return;
      disposeMaterial(material, disposedTextures, closedImages);
      disposedMaterials.add(material);
    });

    const skinnedMesh = mesh as THREE.SkinnedMesh;
    if (
      skinnedMesh.isSkinnedMesh &&
      skinnedMesh.skeleton &&
      !disposedSkeletons.has(skinnedMesh.skeleton)
    ) {
      skinnedMesh.skeleton.dispose();
      disposedSkeletons.add(skinnedMesh.skeleton);
    }
  });

  model.clear();
};

const setModelOpacity = (obj: THREE.Object3D, fadeOpacity: number) => {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;

    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];

    materials.forEach((material) => {
      if (!material) return;

      let original = fadeMaterialState.get(material);
      if (!original) {
        original = {
          transparent: material.transparent,
          opacity: material.opacity,
          depthWrite: material.depthWrite,
        };
        fadeMaterialState.set(material, original);
      }

      const isFading = fadeOpacity < 0.999;
      const nextTransparent = isFading ? true : original.transparent;
      const nextDepthWrite = isFading ? false : original.depthWrite;

      if (
        material.transparent !== nextTransparent ||
        material.depthWrite !== nextDepthWrite
      ) {
        material.transparent = nextTransparent;
        material.depthWrite = nextDepthWrite;
        material.needsUpdate = true;
      }

      material.opacity = original.opacity * fadeOpacity;
    });
  });
};

export default function Project3DViewer({ project }: Props) {
  const initialView = project.initialView;
  const initialRoom = project.rooms[initialView];

  if (!initialRoom) {
    throw new Error(`Initial view "${initialView}" is missing from project config.`);
  }

  const [view, setView] = useState(initialView);
  const [angleMode, setAngleMode] = useState<AngleMode>("starting");
  const [showInfo, setShowInfo] = useState(false);
  const [isLoading, setIsLoading] = useState(!initialRoom.isFloorPlan);
  const [error, setError] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [modelNavStartIndex, setModelNavStartIndex] = useState(0);

  // States for the automated camera prompt feature
  const [promptIndex, setPromptIndex] = useState(0);
  const [promptedAngle, setPromptedAngle] = useState<AngleMode | null>(null);
  const [isHoveringAngleNav, setIsHoveringAngleNav] = useState(false);

  const modelNavRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const loaderRef = useRef<GLTFLoader | null>(null);
  const frameRef = useRef<number>(0);
  const fadeFrameRef = useRef<number>(0);

  const hotspotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tempV = useRef(new THREE.Vector3());
  const hotspotWorldPos = useRef(new THREE.Vector3());
  const hotspotUpdateRef = useRef<() => void>(() => undefined);
  const viewportSizeRef = useRef({ width: 0, height: 0 });
  const shadowLightRef = useRef<THREE.DirectionalLight | null>(null);

  const isTransitioningRef = useRef(false);
  const currentViewRef = useRef(initialView);
  const currentAngleRef = useRef<AngleMode>("starting");
  const viewerActiveRef = useRef(true);
  const mountGenRef = useRef(0);

  const loadedModels = useRef<Partial<Record<string, THREE.Object3D>>>({});
  const loadingModels = useRef<Partial<Record<string, Promise<THREE.Object3D>>>>({});
  const lruOrder = useRef<string[]>([]);
  const preloadCancelled = useRef(false);
  const currentFadePromise = useRef<(() => void) | null>(null);

  const anchorLookRef = useRef<
    | ((
        pos: THREE.Vector3,
        target: THREE.Vector3,
        viewLimits?: ViewLimitsConfig,
      ) => void)
    | null
  >(null);

  const pitchLimitsRef = useRef({
    min: -Math.PI / 2 + 0.001,
    max: Math.PI / 2 - 0.001,
  });

  const setTransitioning = useCallback((value: boolean) => {
    isTransitioningRef.current = value;
    setIsTransitioning(value);
  }, []);

  const getModelNavStride = useCallback(() => {
    const nav = modelNavRef.current;
    if (!nav) return 160;
    const firstButton = nav.querySelector<HTMLElement>(".pill-btn");
    const track = nav.querySelector<HTMLElement>(".nav-track");
    const gap = track ? Number.parseFloat(getComputedStyle(track).columnGap || "0") : 0;
    return (firstButton?.offsetWidth ?? 154) + gap;
  }, []);

  const roomCount = Object.keys(project.rooms).length;
  const maxModelNavStartIndex = Math.max(0, roomCount - 4);
  const canScrollModelsBack = modelNavStartIndex > 0;
  const canScrollModelsForward = modelNavStartIndex < maxModelNavStartIndex;

  const scrollModelNavToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const nav = modelNavRef.current;
      if (!nav) return;
      const maxIndex = Math.max(0, Object.keys(project.rooms).length - 4);
      const nextIndex = THREE.MathUtils.clamp(index, 0, maxIndex);
      setModelNavStartIndex(nextIndex);
      nav.scrollTo({
        left: nextIndex * getModelNavStride(),
        behavior,
      });
    },
    [getModelNavStride, project.rooms],
  );

  const syncModelNavIndexFromScroll = useCallback(() => {
    const nav = modelNavRef.current;
    if (!nav) return;
    const stride = getModelNavStride();
    if (!Number.isFinite(stride) || stride <= 0) return;
    const maxIndex = Math.max(0, Object.keys(project.rooms).length - 4);
    const index = THREE.MathUtils.clamp(
      Math.round(nav.scrollLeft / stride),
      0,
      maxIndex,
    );
    setModelNavStartIndex(index);
  }, [getModelNavStride, project.rooms]);

  const scrollModelNav = useCallback(
    (direction: -1 | 1) => {
      scrollModelNavToIndex(modelNavStartIndex + direction);
    },
    [modelNavStartIndex, scrollModelNavToIndex],
  );

  const bringModelIntoFullView = useCallback(
    (index: number) => {
      const lastFullyVisibleIndex = modelNavStartIndex + 3;
      if (index < modelNavStartIndex) {
        scrollModelNavToIndex(index);
      } else if (index > lastFullyVisibleIndex) {
        scrollModelNavToIndex(Math.max(0, index - 3));
      }
    },
    [modelNavStartIndex, scrollModelNavToIndex],
  );

  // Auto-prompt interval (5s loop: 2s gap + 3s visible)
  useEffect(() => {
    const room = project.rooms[view];
    if (!room || room.isFloorPlan) return;

    const interval = setInterval(() => {
      setPromptIndex((prev) => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, [view, project.rooms]);

  // Handle auto-prompt display logic
  useEffect(() => {
    const room = project.rooms[view];
    if (!room || room.isFloorPlan) {
      setPromptedAngle(null);
      return;
    }

    const availableModes = ANGLE_MODES.filter((m) => m !== angleMode);
    if (availableModes.length === 0) return;

    const mode = availableModes[promptIndex % availableModes.length];
    setPromptedAngle(mode);

    // Keep tooltip visible for 3 seconds, then hide it (leaving a 2s gap)
    const hideTimer = setTimeout(() => {
      setPromptedAngle(null);
    }, 3000);

    return () => clearTimeout(hideTimer);
  }, [promptIndex, angleMode, view, project.rooms]);

  useEffect(() => {
    const nav = modelNavRef.current;
    if (!nav) return;
    setModelNavStartIndex(0);
    nav.scrollTo({ left: 0, behavior: "auto" });

    const frame = window.requestAnimationFrame(() => {
      nav.scrollTo({ left: 0, behavior: "auto" });
      setModelNavStartIndex(0);
    });

    nav.addEventListener("scroll", syncModelNavIndexFromScroll, { passive: true });
    window.addEventListener("resize", syncModelNavIndexFromScroll);

    return () => {
      window.cancelAnimationFrame(frame);
      nav.removeEventListener("scroll", syncModelNavIndexFromScroll);
      window.removeEventListener("resize", syncModelNavIndexFromScroll);
    };
  }, [project.rooms, syncModelNavIndexFromScroll]);

  const touchLru = useCallback((key: string) => {
    lruOrder.current = lruOrder.current.filter((item) => item !== key);
    lruOrder.current.push(key);
  }, []);

  const fadeTransition = useCallback(
    (
      fromObj: THREE.Object3D | null,
      toObj: THREE.Object3D | null,
      duration = 300,
    ): Promise<void> => {
      return new Promise((resolve) => {
        if (fadeFrameRef.current) {
          cancelAnimationFrame(fadeFrameRef.current);
          fadeFrameRef.current = 0;
        }

        if (currentFadePromise.current) {
          currentFadePromise.current();
        }
        currentFadePromise.current = resolve;

        const startTime = performance.now();

        if (fromObj) {
          fromObj.visible = true;
          setModelOpacity(fromObj, 1);
        }

        if (toObj) {
          toObj.visible = true;
          setModelOpacity(toObj, 0);
        }

        const animate = () => {
          const elapsed = performance.now() - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easeProgress =
            progress < 0.5
              ? 4 * progress * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 3) / 2;

          if (fromObj) setModelOpacity(fromObj, 1 - easeProgress);
          if (toObj) setModelOpacity(toObj, easeProgress);

          if (progress < 1) {
            fadeFrameRef.current = requestAnimationFrame(animate);
            return;
          }

          if (fromObj) {
            setModelOpacity(fromObj, 0);
            fromObj.visible = false;
            setModelOpacity(fromObj, 1);
          }

          if (toObj) setModelOpacity(toObj, 1);

          fadeFrameRef.current = 0;
          currentFadePromise.current = null;
          resolve();
        };

        fadeFrameRef.current = requestAnimationFrame(animate);
      });
    },
    [],
  );

  const loadModelOnDemand = useCallback(
    async (viewKey: string): Promise<THREE.Object3D> => {
      const scene = sceneRef.current;
      const loader = loaderRef.current;
      const room = project.rooms[viewKey];
      const callGeneration = mountGenRef.current;

      if (!room) throw new Error(`Unknown room: ${viewKey}`);
      if (room.isFloorPlan || !room.model) {
        return new THREE.Object3D();
      }
      if (!scene || !loader) throw new Error("Renderer not initialized");

      const existing = loadedModels.current[viewKey];
      if (existing) {
        touchLru(viewKey);
        return existing;
      }

      const pending = loadingModels.current[viewKey];
      if (pending) return pending;

      const loadPromise = new Promise<THREE.Object3D>((resolve, reject) => {
        loader.load(
          room.model!,
          (result) => {
            if (
              callGeneration !== mountGenRef.current ||
              sceneRef.current !== scene
            ) {
              disposeModel(result.scene);
              reject(new Error("Viewer unmounted while loading"));
              return;
            }

            const gltf = result.scene;
            const box = new THREE.Box3().setFromObject(gltf);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const targetSize = room.modelTransform?.targetSize ?? 12;
            const largestDimension = Math.max(size.x, size.y, size.z) || 1;
            const scale = targetSize / largestDimension;

            gltf.scale.setScalar(scale);
            gltf.position.set(
              -center.x * scale,
              -box.min.y * scale,
              -center.z * scale,
            );

            if (room.modelTransform?.position) {
              gltf.position.add(toVector3(room.modelTransform.position));
            }

            if (room.modelTransform?.rotation) {
              const [x, y, z] = room.modelTransform.rotation;
              gltf.rotation.set(x, y, z);
            }

            const shadowsEnabled = Boolean(room.shadows);
            gltf.traverse((child) => {
              const mesh = child as THREE.Mesh;
              if (!mesh.isMesh) return;
              mesh.castShadow = shadowsEnabled;
              mesh.receiveShadow = shadowsEnabled;
            });

            gltf.visible = false;
            scene.add(gltf);
            loadedModels.current[viewKey] = gltf;
            touchLru(viewKey);
            resolve(gltf);
          },
          undefined,
          reject,
        );
      }).finally(() => {
        delete loadingModels.current[viewKey];
      });

      loadingModels.current[viewKey] = loadPromise;
      return loadPromise;
    },
    [project.rooms, touchLru],
  );

  const evictOverflowModels = useCallback(() => {
    while (lruOrder.current.length > MAX_CACHED_MODELS) {
      const evictKey = lruOrder.current.shift();
      if (!evictKey || evictKey === currentViewRef.current) continue;

      const evictModel = loadedModels.current[evictKey];
      if (!evictModel) continue;

      delete loadedModels.current[evictKey];

      scheduleIdle(() => {
        sceneRef.current?.remove(evictModel);
        disposeModel(evictModel);
        rendererRef.current?.info.reset();
      });
    }
  }, []);

  const handleAngleChange = useCallback(
    async (newMode: AngleMode) => {
      const currentView = currentViewRef.current;
      const room = project.rooms[currentView];
      if (!room || room.isFloorPlan || !room.cameras) return;

      if (newMode === currentAngleRef.current || isTransitioningRef.current) {
        return;
      }

      const controls = controlsRef.current;
      const camera = cameraRef.current;
      if (!controls || !camera) return;

      const nextCamera = room.cameras[newMode];
      const authoredPos = toVector3(nextCamera.position);
      const authoredTarget = toVector3(nextCamera.target);

      const nextPos = pullCameraInForPortrait(authoredPos, authoredTarget);

      setTransitioning(true);
      currentAngleRef.current = newMode;
      applyLimits(controls, room, newMode);
      hotspotUpdateRef.current();

      camera.position.copy(nextPos);
      controls.target.copy(authoredTarget);
      camera.lookAt(authoredTarget);
      controls.update();

      if (newMode !== "overview" && anchorLookRef.current) {
        anchorLookRef.current(nextPos, authoredTarget, nextCamera.viewLimits);
      }

      setAngleMode(newMode);
      setTransitioning(false);
      hotspotUpdateRef.current();
    },
    [project.rooms, setTransitioning],
  );

  const handleViewSwitch = useCallback(
    async (newView: string) => {
      const nextRoom = project.rooms[newView];
      if (!nextRoom) return;
      if (newView === currentViewRef.current || isTransitioningRef.current) return;

      const scene = sceneRef.current;
      const controls = controlsRef.current;
      const camera = cameraRef.current;
      if (!scene || !controls || !camera) return;

      setTransitioning(true);
      hotspotUpdateRef.current();

      const prevViewKey = currentViewRef.current;
      const prevModel = loadedModels.current[prevViewKey];
      if (prevModel) touchLru(prevViewKey);

      if (nextRoom.isFloorPlan) {
        if (prevModel) {
          await fadeTransition(prevModel, null, 250);
          prevModel.visible = false;
        }
        currentViewRef.current = newView;
        setView(newView);
        setTransitioning(false);
        hotspotUpdateRef.current();
        return;
      }

      let nextModel = loadedModels.current[newView];
      if (!nextModel) {
        setIsLoading(true);
        try {
          nextModel = await loadModelOnDemand(newView);
        } catch (err) {
          console.error(err);
          setError(`Failed to load model for ${nextRoom.label}`);
          setIsLoading(false);
          setTransitioning(false);
          return;
        }
        setIsLoading(false);
      } else {
        touchLru(newView);
      }

      const nextMode: AngleMode = "starting";
      const nextCamera = nextRoom.cameras?.[nextMode];

      currentAngleRef.current = nextMode;
      applyLimits(controls, nextRoom, nextMode);

      await fadeTransition(prevModel || null, nextModel, 300);

      if (prevModel && prevViewKey !== newView) {
        prevModel.visible = false;
      }

      nextModel.visible = true;
      setModelOpacity(nextModel, 1);

      currentViewRef.current = newView;
      currentAngleRef.current = nextMode;
      applyLimits(controls, nextRoom, nextMode);

      if (nextCamera) {
        const authoredPos = toVector3(nextCamera.position);
        const authoredTarget = toVector3(nextCamera.target);

        const finalPos = pullCameraInForPortrait(authoredPos, authoredTarget);

        camera.position.copy(finalPos);
        controls.target.copy(authoredTarget);
        camera.lookAt(authoredTarget);
        controls.update();

        if (anchorLookRef.current) {
          anchorLookRef.current(finalPos, authoredTarget, nextCamera.viewLimits);
        }
      }

      const shadowsEnabled = Boolean(nextRoom.shadows);
      if (rendererRef.current) {
        rendererRef.current.shadowMap.enabled = shadowsEnabled;
        if (shadowsEnabled) {
          rendererRef.current.shadowMap.needsUpdate = true;
        }
      }
      if (shadowLightRef.current) {
        shadowLightRef.current.castShadow = shadowsEnabled;
      }

      setView(newView);
      setAngleMode(nextMode);
      setTransitioning(false);
      evictOverflowModels();
      hotspotUpdateRef.current();
    },
    [
      evictOverflowModels,
      fadeTransition,
      loadModelOnDemand,
      project.rooms,
      setTransitioning,
      touchLru,
    ],
  );

  useEffect(() => {
    if (!mountRef.current) return;

    const mySession = ++viewerSessionId;
    viewerActiveRef.current = true;
    preloadCancelled.current = false;
    mountGenRef.current += 1;
    const myGeneration = mountGenRef.current;

    const container = mountRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    viewportSizeRef.current = { width, height };

    const first3DRoom =
      Object.values(project.rooms).find((r) => !r.isFloorPlan && r.cameras) ||
      Object.values(project.rooms)[0];

    const startRoom = project.rooms[initialView] || first3DRoom;
    const startCamera =
      startRoom.cameras?.starting ||
      first3DRoom.cameras?.starting || {
        position: [0, 5, 10] as [number, number, number],
        target: [0, 0, 0] as [number, number, number],
        viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
        zoom: { enableZoom: true, minDistance: 0.1, maxDistance: 100 },
      };

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = Boolean(startRoom.shadows);
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    sceneRef.current = scene;

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(
      computeAdaptiveFov(initialAspect),
      initialAspect,
      0.1,
      1500,
    );

    const authoredStartPos = toVector3(startCamera.position);
    const authoredStartTarget = toVector3(startCamera.target);

    const appliedStartPos = pullCameraInForPortrait(
      authoredStartPos,
      authoredStartTarget,
    );

    camera.position.copy(appliedStartPos);
    camera.lookAt(authoredStartTarget);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.copy(authoredStartTarget);
    currentAngleRef.current = "starting";
    applyLimits(controls, startRoom, "starting");
    controls.update();
    controlsRef.current = controls;

    const frozenPosition = camera.position.clone();
    const forward0 = new THREE.Vector3();
    camera.getWorldDirection(forward0);
    let yaw = Math.atan2(-forward0.x, -forward0.z);
    let pitch = Math.asin(THREE.MathUtils.clamp(forward0.y, -1, 1));

    if (startCamera.viewLimits) {
      const hardCap = Math.PI / 2 - 0.001;
      const { up, down } = startCamera.viewLimits.vertical;
      pitchLimitsRef.current = {
        min: Math.max(-hardCap, pitch - THREE.MathUtils.degToRad(down)),
        max: Math.min(hardCap, pitch + THREE.MathUtils.degToRad(up)),
      };
    }

    let targetYaw = yaw;
    let targetPitch = pitch;
    let velocityYaw = 0;
    let velocityPitch = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      const currentRoom = project.rooms[currentViewRef.current];
      if (currentRoom?.isFloorPlan) return;
      const mode = readAngleMode(currentAngleRef);
      if (mode === "overview") return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onPointerMove = (e: PointerEvent) => {
      const currentRoom = project.rooms[currentViewRef.current];
      if (currentRoom?.isFloorPlan) return;
      const mode = readAngleMode(currentAngleRef);
      if (mode === "overview" || !isDragging) return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const sensitivity = 0.005;
      targetYaw -= dx * sensitivity;
      targetPitch -= dy * sensitivity;

      targetPitch = THREE.MathUtils.clamp(
        targetPitch,
        pitchLimitsRef.current.min,
        pitchLimitsRef.current.max,
      );

      velocityYaw = -dx * sensitivity;
      velocityPitch = -dy * sensitivity;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
    };

    canvas.addEventListener("pointerdown", onPointerDown, { capture: true });
    canvas.addEventListener("pointermove", onPointerMove, { capture: true });
    canvas.addEventListener("pointerup", onPointerUp, { capture: true });
    canvas.addEventListener("pointercancel", onPointerUp, { capture: true });

    const applyLook = () => {
      const damping = 0.85;
      if (!isDragging) {
        targetYaw += velocityYaw;
        targetPitch += velocityPitch;
        velocityYaw *= damping;
        velocityPitch *= damping;
        if (Math.abs(velocityYaw) < 1e-5) velocityYaw = 0;
        if (Math.abs(velocityPitch) < 1e-5) velocityPitch = 0;

        targetPitch = THREE.MathUtils.clamp(
          targetPitch,
          pitchLimitsRef.current.min,
          pitchLimitsRef.current.max,
        );
      }

      yaw += (targetYaw - yaw) * 0.18;
      pitch += (targetPitch - pitch) * 0.18;

      const euler = new THREE.Euler(pitch, yaw, 0, "YXZ");
      camera.quaternion.setFromEuler(euler);
      camera.position.copy(frozenPosition);
    };

    anchorLookRef.current = (
      pos: THREE.Vector3,
      target: THREE.Vector3,
      viewLimits?: ViewLimitsConfig,
    ) => {
      frozenPosition.copy(pos);
      camera.position.copy(pos);

      const dir = new THREE.Vector3().subVectors(target, pos).normalize();
      yaw = Math.atan2(-dir.x, -dir.z);
      pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1));
      targetYaw = yaw;
      targetPitch = pitch;
      velocityYaw = 0;
      velocityPitch = 0;

      const hardCap = Math.PI / 2 - 0.001;
      if (viewLimits) {
        pitchLimitsRef.current = {
          min: Math.max(-hardCap, pitch - THREE.MathUtils.degToRad(viewLimits.vertical.down)),
          max: Math.min(hardCap, pitch + THREE.MathUtils.degToRad(viewLimits.vertical.up)),
        };
      } else {
        pitchLimitsRef.current = { min: -hardCap, max: hardCap };
      }

      const euler = new THREE.Euler(pitch, yaw, 0, "YXZ");
      camera.quaternion.setFromEuler(euler);
    };

    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(10, 15, 10);
    key.castShadow = Boolean(startRoom.shadows);
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.bias = -0.0005;
    scene.add(key);
    shadowLightRef.current = key;

    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    scene.add(hemi);

    const draco = new DRACOLoader();
    draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    draco.setWorkerLimit(2);

    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    loaderRef.current = loader;

    const updateHotspots = () => {
      const room = project.rooms[currentViewRef.current];
      if (!room || room.isFloorPlan) {
        hotspotRefs.current.forEach((el) => {
          if (el) el.style.opacity = "0";
        });
        return;
      }

      const currentHotspots = room.hotspots ?? [];
      if (hotspotRefs.current.length === 0) return;

      const { width: vw, height: vh } = viewportSizeRef.current;
      const inOverview = readAngleMode(currentAngleRef) === "overview";

      currentHotspots.forEach((hotspot, index) => {
        const element = hotspotRefs.current[index];
        if (!element) return;

        hotspotWorldPos.current.set(...hotspot.position);

        tempV.current.copy(hotspotWorldPos.current);
        tempV.current.project(camera);

        const x = (tempV.current.x * 0.5 + 0.5) * vw;
        const y = (tempV.current.y * -0.5 + 0.5) * vh;

        if (tempV.current.z > 1 || isTransitioningRef.current) {
          element.style.opacity = "0";
          element.style.pointerEvents = "none";
        } else {
          element.style.opacity = "1";
          element.style.pointerEvents = "auto";

          let scale = 1;
          if (inOverview) {
            const distance = hotspotWorldPos.current.distanceTo(camera.position);
            scale = THREE.MathUtils.clamp(HOTSPOT_OVERVIEW_REF_DISTANCE / distance, 0.3, 1);
          }

          element.style.transform =
            `translate3d(-50%, -50%, 0) translate3d(${x}px, ${y}px, 0) scale(${scale.toFixed(3)})`;
        }
      });
    };
    hotspotUpdateRef.current = updateHotspots;

    const onResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      viewportSizeRef.current = { width: w, height: h };

      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = computeAdaptiveFov(aspect);
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
      updateHotspots();
    };
    window.addEventListener("resize", onResize);

    if (mySession === viewerSessionId) {
      if (!startRoom.isFloorPlan) {
        loadModelOnDemand(initialView)
          .then((initialModel) => {
            if (mySession !== viewerSessionId || myGeneration !== mountGenRef.current) return;
            initialModel.visible = true;
            setModelOpacity(initialModel, 1);
            if (startRoom.shadows) renderer.shadowMap.needsUpdate = true;
            setIsLoading(false);
            updateHotspots();
          })
          .catch((err) => {
            if (mySession !== viewerSessionId || myGeneration !== mountGenRef.current) return;
            console.error(err);
            setError("Failed to load initial model");
            setIsLoading(false);
          });
      } else {
        setIsLoading(false);
      }
    }

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      const currentRoom = project.rooms[currentViewRef.current];

      if (!currentRoom?.isFloorPlan) {
        const mode = readAngleMode(currentAngleRef);
        if (mode === "overview") {
          controls.update();
        } else {
          applyLook();
        }
        updateHotspots();
        renderer.render(scene, camera);
      }
    };
    animate();

    return () => {
      viewerActiveRef.current = false;
      preloadCancelled.current = true;

      if (fadeFrameRef.current) cancelAnimationFrame(fadeFrameRef.current);
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", onResize);

      canvas.removeEventListener("pointerdown", onPointerDown, { capture: true });
      canvas.removeEventListener("pointermove", onPointerMove, { capture: true });
      canvas.removeEventListener("pointerup", onPointerUp, { capture: true });
      canvas.removeEventListener("pointercancel", onPointerUp, { capture: true });

      Object.values(loadedModels.current).forEach((obj) => {
        if (!obj) return;
        scene.remove(obj);
        disposeModel(obj);
      });
      loadedModels.current = {};
      loadingModels.current = {};
      lruOrder.current = [];

      controls.dispose();
      draco.dispose();
      renderer.dispose();
      renderer.forceContextLoss();

      hotspotUpdateRef.current = () => undefined;
      anchorLookRef.current = null;
      controlsRef.current = null;
      loaderRef.current = null;
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      shadowLightRef.current = null;

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [initialView, loadModelOnDemand, project.rooms]);

  useEffect(() => {
    const id = requestAnimationFrame(() => hotspotUpdateRef.current());
    return () => cancelAnimationFrame(id);
  }, [view, angleMode]);

  const activeRoom = project.rooms[view];

  return (
    <>
      <div className={`loading-screen ${!isLoading ? "hidden" : ""}`}>
        <div className="loading-text">Preparing Models</div>
        <div className="progress-container">
          <div className="progress-bar" style={{ width: "100%" }} />
        </div>
        <div className="progress-percent">Loading 3D Assets...</div>
      </div>

      {error && <div className="error-message">⚠️ {error}</div>}

      <div className="fullscreen-wrapper">
        <div className="canvas-container" ref={mountRef} />

        {activeRoom.isFloorPlan && activeRoom.floorPlan && (
          <InteractiveFloorPlan
            config={activeRoom.floorPlan}
            projectName={project.title}
            onSelectRoom={handleViewSwitch}
            isTransitioning={isTransitioning}
          />
        )}

        <div className="hotspots-layer">
          {!activeRoom.isFloorPlan &&
            activeRoom.hotspots?.map((hotspot, index) => (
              <button
                key={`${view}-hotspot-${index}`}
                ref={(element) => {
                  hotspotRefs.current[index] = element;
                }}
                className="hotspot-btn interactive"
                onClick={() => !isTransitioning && handleViewSwitch(hotspot.target)}
                disabled={isTransitioning}
              >
                <div className="hotspot-dot" />
                <span>{hotspot.label}</span>
              </button>
            ))}
        </div>

        <div className={`ui-layer ${!isLoading ? "visible" : ""}`}>
          <div className="header-area">
            <div className="header-left interactive">
              <Link href="/projects" className="back-link">
                <span>←</span> Back
              </Link>
              <h1 className="project-title">{project.title}</h1>
              <div className="project-subtitle">{project.subtitle}</div>

              <button
                type="button"
                className="mobile-info-btn interactive"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowInfo(true);
                }}
              >
                View Details
              </button>

              <div
                className={`mobile-overlay interactive ${showInfo ? "open" : ""}`}
                onClick={() => setShowInfo(false)}
              />

              <div className={`info-card interactive ${showInfo ? "open" : ""}`}>
                <div className="mobile-card-header">
                  <h2>{project.overview.heading}</h2>
                  <button
                    type="button"
                    className="close-btn interactive"
                    onClick={() => setShowInfo(false)}
                  >
                    ✕
                  </button>
                </div>
                {project.overview.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Camera angle panel (hidden while on 2D floor plan) */}
          {!activeRoom.isFloorPlan && (
            <div 
              className="angle-nav-container interactive"
              onMouseEnter={() => setIsHoveringAngleNav(true)}
              onMouseLeave={() => setIsHoveringAngleNav(false)}
              onTouchStart={() => setIsHoveringAngleNav(true)}
              onTouchEnd={() => setIsHoveringAngleNav(false)}
            >
              {ANGLE_MODES.map((mode) => {
                const isPrompted = promptedAngle === mode && !isHoveringAngleNav;
                return (
                  <button
                    key={mode}
                    type="button"
                    className={`angle-pill-btn ${angleMode === mode ? "active" : ""} ${isPrompted ? "prompted" : ""}`}
                    onClick={() => handleAngleChange(mode)}
                    disabled={isTransitioning}
                    aria-label={ANGLE_LABELS[mode]}
                  >
                    <span className="angle-icon">{ANGLE_ICONS[mode]}</span>
                    <span className="angle-label">{ANGLE_LABELS[mode]}</span>
                    
                    <div className={`angle-prompt-tooltip ${isPrompted ? "visible" : ""}`}>
                      Try out {ANGLE_LABELS[mode]}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom Navigation Pills */}
          <div
            className={`nav-container interactive ${
              canScrollModelsBack ? "can-scroll-back" : ""
            } ${canScrollModelsForward ? "can-scroll-forward" : ""}`}
          >
            {/* Always render Left Arrow, disable when at the start */}
            <button
              type="button"
              className="model-nav-arrow model-nav-arrow-left"
              onClick={() => scrollModelNav(-1)}
              aria-label="Show previous models"
              disabled={!canScrollModelsBack}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.5 5 7.5 12l7 7" />
              </svg>
            </button>

            <div
              className="nav-pills"
              ref={modelNavRef}
              onScroll={syncModelNavIndexFromScroll}
            >
              <div className="nav-track">
                {Object.entries(project.rooms).map(([roomId, room], index) => (
                  <button
                    key={roomId}
                    className={`pill-btn ${view === roomId ? "active" : ""}`}
                    onClick={() => {
                      bringModelIntoFullView(index);
                      handleViewSwitch(roomId);
                    }}
                    disabled={isTransitioning}
                  >
                    {room.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Always render Right Arrow, disable when at the end */}
            <button
              type="button"
              className="model-nav-arrow model-nav-arrow-right"
              onClick={() => scrollModelNav(1)}
              aria-label="Show next models"
              disabled={!canScrollModelsForward}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9.5 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}