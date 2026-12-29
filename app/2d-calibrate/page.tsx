"use client";

import React, { useState, useRef, useEffect } from "react";

type Point = { x: number; y: number };

type Region = {
  id: string;
  label: string;
  points: Point[];
};

type DragState = {
  type: "idle" | "move_region" | "move_point";
  regionIndex: number;
  pointIndex: number; // -1 if moving the whole region
  startPos: Point;
  originalPoints: Point[]; // Used to calculate delta
};

export default function Calibrate2DTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [imageName, setImageName] = useState("uploaded-image.png");
  const [naturalDims, setNaturalDims] = useState({ w: 1024, h: 1024 });

  const [regions, setRegions] = useState<Region[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<number | null>(null);
  
  // Drawing state
  const [drawingPoints, setDrawingPoints] = useState<Point[]>([]);
  const [mousePos, setMousePos] = useState<Point>({ x: 0, y: 0 });

  const [dragState, setDragState] = useState<DragState>({
    type: "idle",
    regionIndex: -1,
    pointIndex: -1,
    startPos: { x: 0, y: 0 },
    originalPoints: [],
  });

  const svgRef = useRef<SVGSVGElement>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Delete selected region
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedRegion !== null && document.activeElement?.tagName !== "INPUT") {
          handleDeleteRegion(selectedRegion);
        }
      }
      // Cancel drawing
      if (e.key === "Escape") {
        setDrawingPoints([]);
      }
      // Finish drawing
      if (e.key === "Enter" && drawingPoints.length >= 3) {
        finishDrawing();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedRegion, drawingPoints, regions]);

  // Load Image and strictly extract its native resolution
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageName(file.name);
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      setRegions([]);
      setSelectedRegion(null);
      setDrawingPoints([]);

      const img = new Image();
      img.onload = () => {
        setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
      };
      img.src = url;
    }
  };

  // Mathematically accurate coordinate mapping using native SVG Matrix
  const getMappedCoords = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    
    const svgP = pt.matrixTransform(ctm.inverse());
    return { x: Math.round(svgP.x), y: Math.round(svgP.y) };
  };

  // --- DRAWING LOGIC ---
  const finishDrawing = () => {
    if (drawingPoints.length < 3) return;
    const newRegion: Region = {
      id: `room-${regions.length + 1}`,
      label: `Room ${regions.length + 1}`,
      points: [...drawingPoints],
    };
    setRegions([...regions, newRegion]);
    setSelectedRegion(regions.length);
    setDrawingPoints([]);
  };

  // --- POINTER EVENTS ---

  const handleBackgroundPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return; // Left click only
    const coords = getMappedCoords(e);

    if (drawingPoints.length > 0) {
      // Add next point to polygon
      setDrawingPoints([...drawingPoints, coords]);
    } else {
      // Not drawing. Click background to deselect or start drawing.
      if (selectedRegion !== null) {
        setSelectedRegion(null);
      } else {
        setDrawingPoints([coords]);
      }
    }
  };

  const handleRegionPointerDown = (e: React.PointerEvent<SVGPolygonElement>, index: number) => {
    if (e.button !== 0 || drawingPoints.length > 0) return;
    e.stopPropagation();
    setSelectedRegion(index);
    setDragState({
      type: "move_region",
      regionIndex: index,
      pointIndex: -1,
      startPos: getMappedCoords(e),
      originalPoints: JSON.parse(JSON.stringify(regions[index].points)),
    });
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handleHandlePointerDown = (e: React.PointerEvent<SVGCircleElement>, regionIndex: number, pointIndex: number) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setSelectedRegion(regionIndex);
    setDragState({
      type: "move_point",
      regionIndex,
      pointIndex,
      startPos: getMappedCoords(e),
      originalPoints: JSON.parse(JSON.stringify(regions[regionIndex].points)),
    });
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const coords = getMappedCoords(e);
    setMousePos(coords);

    if (dragState.type === "idle") return;

    const dx = coords.x - dragState.startPos.x;
    const dy = coords.y - dragState.startPos.y;

    setRegions((prev) => {
      const next = [...prev];
      const newPoints = JSON.parse(JSON.stringify(dragState.originalPoints));

      if (dragState.type === "move_point") {
        newPoints[dragState.pointIndex].x += dx;
        newPoints[dragState.pointIndex].y += dy;
      } else if (dragState.type === "move_region") {
        newPoints.forEach((p: Point) => {
          p.x += dx;
          p.y += dy;
        });
      }

      next[dragState.regionIndex] = { ...next[dragState.regionIndex], points: newPoints };
      return next;
    });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragState.type !== "idle") {
      setDragState({ type: "idle", regionIndex: -1, pointIndex: -1, startPos: { x: 0, y: 0 }, originalPoints: [] });
      svgRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  // --- UI HANDLERS ---

  const handleUpdateRegion = (index: number, field: "id" | "label", value: string) => {
    const updated = [...regions];
    updated[index][field] = value;
    setRegions(updated);
  };

  const handleDeleteRegion = (index: number) => {
    setRegions(regions.filter((_, i) => i !== index));
    if (selectedRegion === index) setSelectedRegion(null);
    else if (selectedRegion && selectedRegion > index) setSelectedRegion(selectedRegion - 1);
  };

  // Helpers for text centering and string generation
  const toPointsString = (pts: Point[]) => pts.map(p => `${p.x},${p.y}`).join(" ");
  
  const getBoundingBoxCenter = (points: Point[]) => {
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      y: (Math.min(...ys) + Math.max(...ys)) / 2,
    };
  };

  const generatedCode = `
          {
            name: "YOUR_FLOOR_NAME_HERE",
            image: "/floor-plan/${imageName}", 
            viewBox: "0 0 ${naturalDims.w} ${naturalDims.h}", 
            regions: [
${regions.map((r) => `              { id: "${r.id}", label: "${r.label}", points: "${toPointsString(r.points)}" },`).join("\n")}
            ],
          },
  `.trim();

  const handleRadius = Math.max(8, Math.min(naturalDims.w, naturalDims.h) * 0.008);

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif", backgroundColor: "#0d0d0d", color: "#fff" }}>
      
      {/* LEFT SIDE: DRAWING CANVAS */}
      <div style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column", borderRight: "1px solid #333" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2>1. Upload & Draw Map</h2>
          <input type="file" accept="image/*" onChange={handleFileChange} />
        </div>

        {imageSrc ? (
          <div
            style={{
              position: "relative",
              backgroundColor: "#1a1a1a",
              flex: 1,
              borderRadius: "8px",
              overflow: "hidden", 
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px"
            }}
          >
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              <img
                src={imageSrc}
                alt="Floor plan to calibrate"
                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "contain" }}
                draggable={false}
              />

              <svg
                ref={svgRef}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  cursor: drawingPoints.length > 0 ? "crosshair" : "default",
                  touchAction: "none"
                }}
                viewBox={`0 0 ${naturalDims.w} ${naturalDims.h}`}
                preserveAspectRatio="xMidYMid meet"
                onPointerDown={handleBackgroundPointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
              >
                {/* Render Saved Regions */}
                {regions.map((region, i) => {
                  const isSelected = selectedRegion === i;
                  const center = getBoundingBoxCenter(region.points);
                  
                  return (
                    <g key={i}>
                      <polygon
                        points={toPointsString(region.points)}
                        fill={isSelected ? "rgba(74, 144, 226, 0.4)" : "rgba(74, 144, 226, 0.15)"}
                        stroke={isSelected ? "#ffffff" : "#4a90e2"}
                        strokeWidth={isSelected ? handleRadius * 0.4 : handleRadius * 0.2}
                        style={{ cursor: "move", transition: "fill 0.2s" }}
                        onPointerDown={(e) => handleRegionPointerDown(e, i)}
                      />
                      <text
                        x={center.x}
                        y={center.y}
                        fill="#fff"
                        fontSize={handleRadius * 2.5}
                        fontWeight="bold"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{ pointerEvents: "none", textShadow: "0px 2px 6px rgba(0,0,0,0.9)" }}
                      >
                        {region.label}
                      </text>

                      {/* Editing Vertex Handles */}
                      {isSelected && region.points.map((p, pIndex) => (
                        <circle
                          key={pIndex}
                          cx={p.x}
                          cy={p.y}
                          r={handleRadius}
                          fill="#ffffff"
                          stroke="#111"
                          strokeWidth={handleRadius * 0.2}
                          style={{ cursor: "pointer" }}
                          onPointerDown={(e) => handleHandlePointerDown(e, i, pIndex)}
                        />
                      ))}
                    </g>
                  );
                })}

                {/* Render Currently Drawing Polygon */}
                {drawingPoints.length > 0 && (
                  <g>
                    <polyline
                      points={toPointsString(drawingPoints)}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={handleRadius * 0.4}
                      strokeDasharray="4"
                    />
                    <line
                      x1={drawingPoints[drawingPoints.length - 1].x}
                      y1={drawingPoints[drawingPoints.length - 1].y}
                      x2={mousePos.x}
                      y2={mousePos.y}
                      stroke="#ffffff"
                      strokeWidth={handleRadius * 0.4}
                      strokeDasharray="4"
                      opacity={0.5}
                    />
                    
                    {/* First Point / Close Handle */}
                    <circle
                      cx={drawingPoints[0].x}
                      cy={drawingPoints[0].y}
                      r={handleRadius * 1.5}
                      fill={drawingPoints.length >= 3 ? "#4ae26c" : "#e24a4a"}
                      stroke="#ffffff"
                      strokeWidth={handleRadius * 0.3}
                      style={{ cursor: drawingPoints.length >= 3 ? "pointer" : "default" }}
                      onPointerDown={(e) => {
                        if (drawingPoints.length >= 3) {
                          e.stopPropagation();
                          finishDrawing();
                        }
                      }}
                    />

                    {/* Other Points */}
                    {drawingPoints.slice(1).map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r={handleRadius * 0.6} fill="#fff" />
                    ))}
                  </g>
                )}
              </svg>
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#666" }}>
            Upload an image to start mapping
          </div>
        )}
      </div>

      {/* RIGHT SIDE: DATA & OUTPUT */}
      <div style={{ width: "450px", padding: "20px", display: "flex", flexDirection: "column", overflowY: "auto", backgroundColor: "#111" }}>
        
        {/* Drawing State UI */}
        {drawingPoints.length > 0 && (
          <div style={{ padding: "16px", background: "rgba(226, 74, 74, 0.1)", border: "1px solid #e24a4a", borderRadius: "8px", marginBottom: "24px" }}>
            <h3 style={{ margin: "0 0 8px 0", color: "#e24a4a" }}>Drawing Shape...</h3>
            <p style={{ fontSize: "13px", color: "#aaa", margin: "0 0 12px 0" }}>
              Click on the image point-by-point to outline the room. Click the green starting dot or press Enter to close.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button 
                onClick={finishDrawing} 
                disabled={drawingPoints.length < 3} 
                style={{ flex: 1, padding: "10px", background: drawingPoints.length >= 3 ? "#4ae26c" : "#555", color: "#000", border: "none", borderRadius: "4px", cursor: drawingPoints.length >= 3 ? "pointer" : "not-allowed", fontWeight: "bold" }}
              >
                Finish Polygon
              </button>
              <button 
                onClick={() => setDrawingPoints([])} 
                style={{ flex: 1, padding: "10px", background: "transparent", color: "#e24a4a", border: "1px solid #e24a4a", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <h2>2. Configure Regions</h2>
        <p style={{ fontSize: "13px", color: "#888", marginBottom: "20px" }}>
          Select a box on the left and press <b>Delete</b> to remove it. Drag corners to adjust.
        </p>

        {regions.length === 0 && <p style={{ color: "#666" }}>No regions drawn yet.</p>}

        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
          {regions.map((region, index) => (
            <div 
              key={index} 
              style={{ 
                padding: "12px", 
                backgroundColor: selectedRegion === index ? "#2a2a2a" : "#1a1a1a", 
                borderRadius: "6px", 
                border: `1px solid ${selectedRegion === index ? "#4a90e2" : "#333"}`,
                cursor: "pointer",
                transition: "all 0.2s"
              }}
              onClick={() => setSelectedRegion(index)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <strong style={{ color: selectedRegion === index ? "#4a90e2" : "#888" }}>
                  Room Shape {index + 1}
                </strong>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteRegion(index); }}
                  style={{ background: "transparent", color: "#ff4d4f", border: "none", cursor: "pointer", fontWeight: "bold" }}
                >
                  ✕
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <input
                  type="text"
                  placeholder="ID (must exactly match your 3D roomId)"
                  value={region.id}
                  onChange={(e) => handleUpdateRegion(index, "id", e.target.value)}
                  style={{ padding: "8px", background: "#000", color: "#fff", border: "1px solid #444", borderRadius: "4px" }}
                />
                <input
                  type="text"
                  placeholder="Label (User visible tooltip)"
                  value={region.label}
                  onChange={(e) => handleUpdateRegion(index, "label", e.target.value)}
                  style={{ padding: "8px", background: "#000", color: "#fff", border: "1px solid #444", borderRadius: "4px" }}
                />
              </div>
            </div>
          ))}
        </div>

        <h2>3. Output Configuration</h2>
        <div style={{ position: "relative" }}>
          <button
            onClick={() => navigator.clipboard.writeText(generatedCode)}
            style={{
              position: "absolute", top: "8px", right: "8px", padding: "6px 12px", cursor: "pointer",
              background: "#4a90e2", color: "#fff", border: "none", borderRadius: "4px", fontWeight: "bold"
            }}
          >
            Copy Code
          </button>
          <pre style={{ background: "#000", padding: "16px", borderRadius: "8px", fontSize: "13px", color: "#0f0", overflowX: "auto", border: "1px solid #333", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {generatedCode}
          </pre>
        </div>
      </div>
    </div>
  );
}