// app/projects/project4/_viewer/three-project.ts

export type Vector3Tuple = [number, number, number];
export type AngleMode = "starting" | "overview" | "angle1" | "angle2";

export type ViewLimitsConfig = {
  horizontal: number;
  vertical: { up: number; down: number };
};

export type ViewZoomConfig = {
  enableZoom: boolean;
  minDistance: number;
  maxDistance: number;
};

export type CameraViewConfig = {
  position: Vector3Tuple;
  target: Vector3Tuple;
  viewLimits: ViewLimitsConfig;
  zoom: ViewZoomConfig;
};

export type HotspotConfig = {
  position: Vector3Tuple;
  target: string;
  label: string;
};

export type RoomControlsConfig = {
  enableRotate: boolean;
  overviewEnablePan: boolean;
  zoomSpeed: number;
  scrollSensitivity: number;
};

// Replace the old FloorPlanConfig types in three-project.ts with this:

export type FloorPlanRegion = {
  id: string; // The roomId in project.rooms it redirects to
  label: string; // Name displayed in tooltip
  points: string; // SVG polygon coordinates "x1,y1 x2,y2 ..."
};

export type FloorPlanData = {
  name: string; // e.g. "GROUND FLOOR"
  image: string; // Path to your floor plan image
  viewBox: string; // e.g. "0 0 1024 1024" (native width and height of the image)
  regions: FloorPlanRegion[];
};

export type FloorPlanConfig = {
  backgroundColor?: string;
  floors: FloorPlanData[];
};

export type RoomConfig = {
  label: string;
  isFloorPlan?: boolean;
  floorPlan?: FloorPlanConfig;
  model?: string;
  cameras?: Record<AngleMode, CameraViewConfig>;
  controls?: RoomControlsConfig;
  shadows?: boolean;
  modelTransform?: {
    targetSize?: number;
    position?: Vector3Tuple;
    rotation?: Vector3Tuple;
  };
  hotspots?: HotspotConfig[];
};

export type Project3DConfig = {
  title: string;
  subtitle: string;
  initialView: string;
  overview: {
    heading: string;
    paragraphs: string[];
  };
  rooms: Record<string, RoomConfig>;
};