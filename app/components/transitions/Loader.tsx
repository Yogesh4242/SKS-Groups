"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

const MIN_DURATION = 1200;
const COMPLETE_HOLD = 180;
const EXIT_DURATION = 1100;

const SVG_WIDTH = 1400;
const SVG_HEIGHT = 360;

const TEXT_TOP = 105;
const TEXT_BOTTOM = 265;

function createWavePath(
  progress: number,
  time: number
) {
  const width = SVG_WIDTH;

  const normalizedProgress = Math.max(
    0,
    Math.min(100, progress)
  );

  const baseY =
    TEXT_BOTTOM -
    (normalizedProgress / 100) *
      (TEXT_BOTTOM - TEXT_TOP);

  const amplitude =
    18 -
    Math.min(normalizedProgress, 90) *
      0.035;

  const phase = time * 0.0015;

  const wave = (x: number) => {
    const normalized = x / width;

    const primary =
      Math.sin(
        normalized *
          Math.PI *
          4.2 +
          phase
      ) * amplitude;

    const secondary =
      Math.sin(
        normalized *
          Math.PI *
          2.1 -
          phase * 0.65
      ) *
      amplitude *
      0.35;

    return (
      baseY +
      primary +
      secondary
    );
  };

  const segments = 8;
  const segmentWidth =
    width / segments;

  let path = `M 0 ${SVG_HEIGHT}`;

  path += ` L 0 ${wave(0)}`;

  for (
    let i = 0;
    i < segments;
    i++
  ) {
    const x0 =
      i * segmentWidth;

    const x1 =
      (i + 1) * segmentWidth;

    const cp1x =
      x0 +
      segmentWidth * 0.33;

    const cp2x =
      x0 +
      segmentWidth * 0.66;

    const cp1y = wave(
      x0 +
        segmentWidth * 0.33
    );

    const cp2y = wave(
      x0 +
        segmentWidth * 0.66
    );

    const y1 = wave(x1);

    path += `
      C
      ${cp1x} ${cp1y}
      ${cp2x} ${cp2y}
      ${x1} ${y1}
    `;
  }

  path += ` L ${width} ${SVG_HEIGHT}`;
  path += " Z";

  return path;
}

type LoaderProps = {
  onComplete?: () => void;
};

export default function Loader({
  onComplete,
}: LoaderProps) {
  const [progress, setProgress] =
    useState(0);

  const [ready, setReady] =
    useState(false);

  const [visible, setVisible] =
    useState(true);

  const [exiting, setExiting] =
    useState(false);

  const [time, setTime] =
    useState(0);

  /*
   * Wait for the page to finish loading.
   */
  useEffect(() => {
    const handleLoad = () => {
      setReady(true);
    };

    if (
      document.readyState ===
      "complete"
    ) {
      handleLoad();
    } else {
      window.addEventListener(
        "load",
        handleLoad
      );
    }

    return () => {
      window.removeEventListener(
        "load",
        handleLoad
      );
    };
  }, []);

  /*
   * Loading animation.
   */
  useEffect(() => {
    let frame: number;

    const startedAt =
      performance.now();

    const animate = (
      now: number
    ) => {
      const elapsed =
        now - startedAt;

      const minimumComplete =
        elapsed >= MIN_DURATION;

      setProgress(
        (current) => {
          let next = current;

          if (current < 65) {
            next =
              current + 0.6;
          } else if (
            current < 88
          ) {
            next =
              current + 0.17;
          } else if (
            ready &&
            minimumComplete
          ) {
            next =
              current + 1.5;
          }

          return Math.min(
            next,
            100
          );
        }
      );

      setTime(now);

      frame =
        requestAnimationFrame(
          animate
        );
    };

    frame =
      requestAnimationFrame(
        animate
      );

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [ready]);

  /*
   * Finish loader.
   */
  useEffect(() => {
    if (progress < 100) {
      return;
    }

    const holdTimer =
      window.setTimeout(() => {
        setExiting(true);

        const exitTimer =
          window.setTimeout(() => {
            setVisible(false);

            document.body.classList.remove(
              "sks-loader-active"
            );

            /*
             * Tell SiteTransitions:
             *
             * "The loader is completely finished."
             */
            onComplete?.();
          }, EXIT_DURATION);

        return () => {
          window.clearTimeout(
            exitTimer
          );
        };
      }, COMPLETE_HOLD);

    return () => {
      window.clearTimeout(
        holdTimer
      );
    };
  }, [progress, onComplete]);

  /*
   * Lock scrolling while loader exists.
   */
  useEffect(() => {
    document.body.classList.add(
      "sks-loader-active"
    );

    return () => {
      document.body.classList.remove(
        "sks-loader-active"
      );
    };
  }, []);

  const wavePath = useMemo(
    () =>
      createWavePath(
        progress,
        time
      ),
    [progress, time]
  );

  if (!visible) {
    return null;
  }

  const percentage =
    Math.round(progress);

  return (
    <div
      className={`sks-loader ${
        exiting
          ? "is-exiting"
          : ""
      }`}
      aria-hidden="true"
    >
      <div className="sks-loader__wrapper">
        <div className="sks-loader__brand">
          <svg
            className="sks-loader__svg"
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <clipPath
                id="sks-liquid-clip"
                clipPathUnits="userSpaceOnUse"
              >
                <path
                  d={wavePath}
                />
              </clipPath>
            </defs>

            {/* BASE TEXT */}

            <text
              x="700"
              y="245"
              textAnchor="middle"
              className="
                sks-loader__text
                sks-loader__text--base
              "
            >
              SKS GROUPS
            </text>

            {/* LIQUID TEXT */}

            <g
              clipPath="url(#sks-liquid-clip)"
            >
              <text
                x="700"
                y="245"
                textAnchor="middle"
                className="
                  sks-loader__text
                  sks-loader__text--liquid
                "
              >
                SKS GROUPS
              </text>
            </g>
          </svg>

          <div className="sks-loader__loading">
            Loading...
            <span>
              {percentage} %
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}