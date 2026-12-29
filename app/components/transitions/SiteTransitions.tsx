"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import * as THREE from "three";
import gsap from "gsap";

import Loader from "./Loader";

import "./transitions.css";



/* =========================================================
   CONFIG
   ========================================================= */

const CONFIG = {
  /*
   * Pages that should show the Loader
   * when navigating INTO them.
   *
   * DO NOT put "/" here.
   *
   * "/" automatically gets the Loader
   * only on the initial website visit.
   */
  loaderPages: [
    "/projects/project1",

    // Add more if required:
    // "/projects/project2",
    // "/services/service1",
  ],

  /*
   * WebGL transition color.
   */
  transitionColor: "#beb9b8",

  /*
   * Desktop transition duration.
   */
  duration: 0.8,

  /*
   * Mobile transition duration.
   */
  mobileDuration: 0.9,
};

/* =========================================================
   SHADERS
   ========================================================= */

const vertexShader = `
varying vec2 vUv;

void main() {
  vec3 pos = position;

  gl_Position =
    projectionMatrix *
    modelViewMatrix *
    vec4(pos, 1.0);

  vUv = uv;
}
`;

const fragmentShader = `
varying vec2 vUv;

uniform float uProgress;
uniform vec3 uColor;

float rand(vec2 n) {
  return fract(
    sin(dot(n, vec2(12.9898, 4.1414))) *
    43758.5453
  );
}

float noise(vec2 p) {
  vec2 ip = floor(p);
  vec2 u = fract(p);

  u = u * u * (3.0 - 2.0 * u);

  float res = mix(
    mix(
      rand(ip),
      rand(ip + vec2(1.0, 0.0)),
      u.x
    ),
    mix(
      rand(ip + vec2(0.0, 1.0)),
      rand(ip + vec2(1.0, 1.0)),
      u.x
    ),
    u.y
  );

  return res * res;
}

void main() {
  float n = noise(vUv * 5.0);

  float edge = 0.185;

  float dissolve = smoothstep(
    1.0 - uProgress - edge,
    1.0 - uProgress + edge,
    n
  );

  float alpha = 1.0 - dissolve;

  gl_FragColor = vec4(
    uColor,
    alpha
  );
}
`;

/* =========================================================
   HELPERS
   ========================================================= */

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");

  const value = parseInt(
    clean,  
    16
  );

  return {
    r: ((value >> 16) & 255) / 255,
    g: ((value >> 8) & 255) / 255,
    b: (value & 255) / 255,
  };
}

/* =========================================================
   COMPONENT
   ========================================================= */

export default function SiteTransitions() {
  const router = useRouter();
  const pathname = usePathname();

  /*
   * Controls the FIRST loader only.
   *
   * true:
   *   Website has just opened.
   *
   * false:
   *   Initial loader has finished.
   */
  const [initialLoaderActive, setInitialLoaderActive] =
    useState(true);

  /*
   * WebGL references.
   */
  const rendererRef =
    useRef<THREE.WebGLRenderer | null>(
      null
    );

  const materialRef =
    useRef<THREE.ShaderMaterial | null>(
      null
    );

  const animationFrameRef =
    useRef<number | null>(null);

  /*
   * Prevent multiple clicks while
   * a transition is running.
   */
  const transitioningRef =
    useRef(false);

  /*
   * Remember the previous route.
   */
  const previousPathRef =
    useRef(pathname);

  /* =======================================================
     INITIAL WEBGL SETUP
     ======================================================= */

  useEffect(() => {
    /*
     * Create canvas.
     */
    const canvas =
      document.createElement(
        "canvas"
      );

    canvas.id =
      "sks-page-transition";

    /*
     * IMPORTANT:
     *
     * This canvas is an overlay.
     *
     * It does NOT take up page space.
     */
    canvas.style.position =
      "fixed";

    canvas.style.top = "0";
    canvas.style.left = "0";

    canvas.style.width =
      "100vw";

    canvas.style.height =
      "100vh";

    canvas.style.pointerEvents =
      "none";

    canvas.style.zIndex =
      "9999";

    document.body.appendChild(
      canvas
    );

    /* -----------------------------------------------
       Renderer
       ----------------------------------------------- */

    const renderer =
      new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
      });

    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        1
      )
    );

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

    rendererRef.current =
      renderer;

    /* -----------------------------------------------
       Scene
       ----------------------------------------------- */

    const scene =
      new THREE.Scene();

    /* -----------------------------------------------
       Camera
       ----------------------------------------------- */

    const cameraZ = 100;

    const createFov = () =>
      2 *
      Math.atan(
        window.innerHeight /
          2 /
          cameraZ
      ) *
      (180 / Math.PI);

    const camera =
      new THREE.PerspectiveCamera(
        createFov(),
        window.innerWidth /
          window.innerHeight,
        0.1,
        1000
      );

    camera.position.z =
      cameraZ;

    scene.add(camera);

    /* -----------------------------------------------
       Geometry
       ----------------------------------------------- */

    const geometry =
      new THREE.PlaneGeometry(
        1,
        1
      );

    /* -----------------------------------------------
       Color
       ----------------------------------------------- */

    const color =
      hexToRgb(
        CONFIG.transitionColor
      );

    /* -----------------------------------------------
       Material
       ----------------------------------------------- */

    const material =
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: {
            value:
              new THREE.Vector3(
                color.r,
                color.g,
                color.b
              ),
          },

          /*
           * 1.5 = invisible
           *
           * 0 = transition fully covering
           */
          uProgress: {
            value: 1.5,
          },
        },

        vertexShader,
        fragmentShader,

        transparent: true,

        depthWrite: false,
      });

    materialRef.current =
      material;

    /* -----------------------------------------------
       Mesh
       ----------------------------------------------- */

    const mesh =
      new THREE.Mesh(
        geometry,
        material
      );

    scene.add(mesh);

    /* -----------------------------------------------
       Resize
       ----------------------------------------------- */

    const resize = () => {
      const width =
        window.innerWidth;

      const height =
        window.innerHeight;

      renderer.setSize(
        width,
        height
      );

      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio,
          1
        )
      );

      camera.aspect =
        width / height;

      camera.fov =
        createFov();

      camera.updateProjectionMatrix();

      mesh.scale.set(
        width,
        height,
        1
      );
    };

    resize();

    window.addEventListener(
      "resize",
      resize
    );

    /* -----------------------------------------------
       Render
       ----------------------------------------------- */

    const render = () => {
      renderer.render(
        scene,
        camera
      );

      animationFrameRef.current =
        requestAnimationFrame(
          render
        );
    };

    render();

    /* -----------------------------------------------
       Cleanup
       ----------------------------------------------- */

    return () => {
      window.removeEventListener(
        "resize",
        resize
      );

      if (
        animationFrameRef.current
      ) {
        cancelAnimationFrame(
          animationFrameRef.current
        );
      }

      geometry.dispose();

      material.dispose();

      renderer.dispose();

      canvas.remove();

      rendererRef.current =
        null;

      materialRef.current =
        null;
    };
  }, []);

  /* =======================================================
     NAVIGATION INTERCEPTION
     ======================================================= */

  useEffect(() => {
    const navigate = (
      href: string
    ) => {
      /*
       * Don't allow multiple
       * transitions simultaneously.
       */
      if (
        transitioningRef.current
      ) {
        return;
      }

      const material =
        materialRef.current;

      /*
       * If WebGL isn't ready,
       * just navigate normally.
       */
      if (!material) {
        router.push(href);
        return;
      }

      transitioningRef.current =
        true;

      const duration =
        window.innerWidth < 768
          ? CONFIG.mobileDuration
          : CONFIG.duration;

      /*
       * COVER CURRENT PAGE
       */
      gsap.killTweensOf(
        material.uniforms.uProgress
      );

      gsap.to(
        material.uniforms
          .uProgress,
        {
          value: 0,

          duration,

          ease: "power3.inOut",

          onComplete: () => {
            /*
             * Screen is now covered.
             *
             * Change route underneath.
             */
            router.push(href);
          },
        }
      );
    };

    const handleClick = (
      event: MouseEvent
    ) => {
      /*
       * Only normal left click.
       */
      if (event.button !== 0) {
        return;
      }

      /*
       * Don't interfere with:
       *
       * Ctrl click
       * Cmd click
       * Shift click
       * Alt click
       */
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target =
        event.target as HTMLElement;

      const link =
        target.closest("a");

      if (!link) {
        return;
      }

      const url =
        new URL(
          link.href,
          window.location.origin
        );

      /*
       * External link.
       */
      if (
        url.origin !==
        window.location.origin
      ) {
        return;
      }

      /*
       * Download.
       */
      if (
        link.hasAttribute(
          "download"
        )
      ) {
        return;
      }

      /*
       * New tab.
       */
      if (
        link.target === "_blank"
      ) {
        return;
      }

      /*
       * Same page.
       */
      if (
        url.pathname ===
          window.location.pathname &&
        url.search ===
          window.location.search &&
        url.hash ===
          window.location.hash
      ) {
        return;
      }

      event.preventDefault();

      navigate(
        url.pathname +
          url.search +
          url.hash
      );
    };

    /*
     * Capture phase.
     *
     * This catches Next.js <Link>
     * clicks before navigation.
     */
    document.addEventListener(
      "click",
      handleClick,
      true
    );

    return () => {
      document.removeEventListener(
        "click",
        handleClick,
        true
      );
    };
  }, [router]);

  /* =======================================================
     AFTER ROUTE CHANGE
     ======================================================= */

  useEffect(() => {
    /*
     * Initial render isn't a page transition.
     */
    if (
      previousPathRef.current ===
      pathname
    ) {
      return;
    }

    previousPathRef.current =
      pathname;

    const material =
      materialRef.current;

    if (!material) {
      return;
    }

    /*
     * Does this destination
     * have its own Loader?
     */
    const isLoaderPage =
      CONFIG.loaderPages.includes(
        pathname
      );

    /*
     * If destination has Loader:
     *
     * Keep WebGL invisible.
     *
     * Loader will appear on top.
     */
    if (isLoaderPage) {
      gsap.killTweensOf(
        material.uniforms.uProgress
      );

      gsap.set(
        material.uniforms.uProgress,
        {
          value: 1.5,
        }
      );

      /*
       * The Loader is responsible
       * for this page's entrance.
       */
      return;
    }

    /*
     * Normal page:
     *
     * Reveal the new page using
     * the WebGL dissolve.
     */
    gsap.killTweensOf(
      material.uniforms.uProgress
    );

    gsap.fromTo(
      material.uniforms.uProgress,
      {
        value: 0,
      },
      {
        value: 1.5,

        duration:
          window.innerWidth < 768
            ? CONFIG.mobileDuration
            : CONFIG.duration,

        ease: "power3.inOut",

        onComplete: () => {
          transitioningRef.current =
            false;
        },
      }
    );
  }, [pathname]);

  /* =======================================================
     LOADER LOGIC
     ======================================================= */

  /*
   * Pages that should have a Loader
   * when entered.
   *
   * "/" is NOT included.
   */
  const isConfiguredLoaderPage =
    CONFIG.loaderPages.includes(
      pathname
    );

  /*
   * Initial loader:
   *
   * Only true when the site first
   * mounts.
   */
  const showInitialLoader =
    initialLoaderActive;

  /*
   * Final decision.
   */
  const showLoader =
    showInitialLoader ||
    isConfiguredLoaderPage;

  return (
    <>
      {showLoader && (
        <Loader
          key={
            showInitialLoader
              ? "initial-loader"
              : `loader-${pathname}`
          }
          onComplete={() => {
            /*
             * Only the INITIAL loader
             * changes this state.
             *
             * Special pages don't affect it.
             */
            if (
              showInitialLoader
            ) {
              setInitialLoaderActive(
                false
              );
            }

            /*
             * Make sure any transition
             * is considered finished.
             */
            transitioningRef.current =
              false;
          }}
        />
      )}
    </>
  );
}