//app/projects/dreamwalk/project1/_viewer/InteractiveFloorPlan.tsx
"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import type { FloorPlanConfig, FloorPlanRegion } from "./three-project";

type Props = {
  config: FloorPlanConfig;
  projectName: string;
  onSelectRoom: (roomId: string) => void;
  isTransitioning: boolean;
};

const AUTO_HIGHLIGHT_MS = 3000;

function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    setIsTouch(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsTouch(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isTouch;
}

function regionCentroid(points: string): { x: number; y: number } | null {
  const pairs = points
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(",").map(Number))
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));

  if (pairs.length === 0) return null;

  const sum = pairs.reduce((acc, [x, y]) => ({ x: acc.x + x, y: acc.y + y }), { x: 0, y: 0 });
  return { x: sum.x / pairs.length, y: sum.y / pairs.length };
}

function FloorPane({
  floor,
  onSelectRoom,
  isTransitioning,
  isTouch,
  isActiveFloor,
  containerRef,
}: {
  floor: any;
  onSelectRoom: (roomId: string) => void;
  isTransitioning: boolean;
  isTouch: boolean;
  isActiveFloor: boolean;
  containerRef: (el: HTMLDivElement | null) => void;
}) {
  const [hoveredRegion, setHoveredRegion] = useState<FloorPlanRegion | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [autoTooltipPos, setAutoTooltipPos] = useState({ x: 0, y: 0 });

  const [svgSize, setSvgSize] = useState({ width: 0, height: 0, top: 0, left: 0 });
  const imgRef = useRef<HTMLImageElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);

  const updateSvgSize = useCallback(() => {
    if (!imgRef.current || !imageContainerRef.current) return;

    const container = imageContainerRef.current.getBoundingClientRect();
    const img = imgRef.current;

    if (!img.naturalWidth || !img.naturalHeight) return;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const containerRatio = container.width / container.height;

    let renderW, renderH, top, left;

    if (containerRatio > imgRatio) {
      renderH = container.height;
      renderW = container.height * imgRatio;
      top = 0;
      left = (container.width - renderW) / 2;
    } else {
      renderW = container.width;
      renderH = container.width / imgRatio;
      left = 0;
      top = (container.height - renderH) / 2;
    }

    setSvgSize({ width: renderW, height: renderH, top, left });
  }, []);

  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      updateSvgSize();
    });

    observer.observe(container);

    if (imgRef.current) {
      if (imgRef.current.complete) {
        updateSvgSize();
      } else {
        imgRef.current.addEventListener("load", updateSvgSize, { once: true });
      }
    }

    return () => observer.disconnect();
  }, [floor.image, updateSvgSize]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  useEffect(() => {
    if (!isTouch || !isActiveFloor || !floor.regions || floor.regions.length === 0) {
      setHoveredRegion(null);
      return;
    }

    let i = 0;
    setHoveredRegion(floor.regions[0]);

    const id = window.setInterval(() => {
      i = (i + 1) % floor.regions.length;
      setHoveredRegion(floor.regions[i]);
    }, AUTO_HIGHLIGHT_MS);

    return () => {
      window.clearInterval(id);
      setHoveredRegion(null);
    };
  }, [isTouch, isActiveFloor, floor.regions]);

  useEffect(() => {
    if (!isTouch || !hoveredRegion || !imgRef.current) return;
    const nat = { w: imgRef.current.naturalWidth || 1, h: imgRef.current.naturalHeight || 1 };
    const centroid = regionCentroid(hoveredRegion.points);
    if (!centroid) return;
    setAutoTooltipPos({
      x: svgSize.left + (centroid.x / nat.w) * svgSize.width,
      y: svgSize.top + (centroid.y / nat.h) * svgSize.height,
    });
  }, [isTouch, hoveredRegion, svgSize]);

  const tooltipPos = isTouch ? autoTooltipPos : { x: mousePos.x + 15, y: mousePos.y + 15 };

  return (
    <div
      className="floorplan-pane"
      ref={(el) => {
        paneRef.current = el;
        containerRef(el);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        if (!isTouch) setHoveredRegion(null);
      }}
    >
      <div className="floorplan-image-container" ref={imageContainerRef}>
        <img
          ref={imgRef}
          src={floor.image}
          alt={`${floor.name} Layout`}
          className="floorplan-img"
          draggable={false}
          onLoad={updateSvgSize}
        />
        <svg
          className="floorplan-svg"
          viewBox={`0 0 ${imgRef.current?.naturalWidth || 0} ${imgRef.current?.naturalHeight || 0}`}
          preserveAspectRatio="none"
          style={{
            width: `${svgSize.width}px`,
            height: `${svgSize.height}px`,
            top: `${svgSize.top}px`,
            left: `${svgSize.left}px`,
          }}
        >
          {floor.regions.map((region: FloorPlanRegion) => (
            <polygon
              key={region.id}
              points={region.points}
              className={`floorplan-polygon ${hoveredRegion?.id === region.id ? "hovered" : ""}`}
              onMouseEnter={() => {
                if (!isTouch) setHoveredRegion(region);
              }}
              onMouseLeave={() => {
                if (!isTouch) setHoveredRegion(null);
              }}
              onClick={() => !isTransitioning && onSelectRoom(region.id)}
            />
          ))}
        </svg>
      </div>

      <div className="floor-glass-label">{floor.name}</div>

      {hoveredRegion && (
        <div
          className={`floorplan-tooltip${isTouch ? " floorplan-tooltip--auto" : ""}`}
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <span>{hoveredRegion.label}</span>
          {!isTouch && <small>Click to view in 3D ➔</small>}
          {isTouch && <small>Tap to view in 3D ➔</small>}
        </div>
      )}
    </div>
  );
}

export default function InteractiveFloorPlan({ config, onSelectRoom, isTransitioning }: Props) {
  const isTouch = useIsTouchDevice();
  const [activeFloorIndex, setActiveFloorIndex] = useState(0);
  const paneEls = useRef<(HTMLDivElement | null)[]>([]);
  const ratios = useRef<number[]>([]);

  useEffect(() => {
    if (!isTouch) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = paneEls.current.findIndex((el) => el === entry.target);
          if (idx !== -1) ratios.current[idx] = entry.intersectionRatio;
        });
        let bestIdx = 0;
        let bestRatio = -1;
        ratios.current.forEach((r, i) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestIdx = i;
          }
        });
        if (bestRatio > 0.5) {
          setActiveFloorIndex((prev) => (prev === bestIdx ? prev : bestIdx));
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] },
    );

    paneEls.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [isTouch, config.floors.length]);

  const setPaneRef = useCallback(
    (index: number) => (el: HTMLDivElement | null) => {
      paneEls.current[index] = el;
    },
    [],
  );

  return (
    <div
      className="floorplan-fullscreen-wrapper interactive"
      style={{ backgroundColor: config.backgroundColor || "#0d0d0d" }}
    >
      <div className="floorplan-split-layout">
        {config.floors.map((floor, index) => (
          <FloorPane
            key={index}
            floor={floor}
            onSelectRoom={onSelectRoom}
            isTransitioning={isTransitioning}
            isTouch={isTouch}
            isActiveFloor={index === activeFloorIndex}
            containerRef={setPaneRef(index)}
          />
        ))}
      </div>
    </div>
  );
}