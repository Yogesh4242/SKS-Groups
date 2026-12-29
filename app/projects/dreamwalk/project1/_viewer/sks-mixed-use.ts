//app/projects/project4/_viewer/sks-mixed-use.ts
import type { Project3DConfig } from "./three-project";

export const sksMixedUseProject: Project3DConfig = {
  title: "Mixed-Use Complex",
  subtitle: "SKS Groups — Commercial Development",
  initialView: "main",

  overview: {
    heading: "Overview",
    paragraphs: [
      "A state-of-the-art commercial development featuring contemporary architecture and sustainable design principles.",
      "Explore the structure in full 3D detail across multiple building configurations — the main building, the canteen, and the surrounding landscape.",
      "Each configuration keeps its own camera positions, view limits, and zoom settings so every room can be calibrated independently.",
    ],
  },

  rooms: {
    main: {
      label: "Main Building",
      model: "/1.glb",
      cameras: {
        starting: {
          position: [3, 3, -9],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
        overview: {
          position: [0, 22, 0.001],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 180,
            vertical: { up: 45, down: 45 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 0.1,
            maxDistance: Infinity,
          },
        },
        angle1: {
          position: [8, 5, -8],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
        angle2: {
          position: [-8, 5, 8],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
      },
      controls: {
        enableRotate: true,
        overviewEnablePan: true,
        zoomSpeed: 0.75,
        scrollSensitivity: 0.8,
      },
      shadows: true,
      modelTransform: { targetSize: 12 },
      hotspots: [],
    },

    canteen: {
      label: "Canteen",
      model: "/canteen.glb",
      cameras: {
        starting: {
          position: [3, 3, -9],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
        overview: {
          position: [0, 22, 0.001],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 180,
            vertical: { up: 45, down: 45 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 0.1,
            maxDistance: Infinity,
          },
        },
        angle1: {
          position: [8, 5, -8],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
        angle2: {
          position: [-8, 5, 8],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
      },
      controls: {
        enableRotate: true,
        overviewEnablePan: true,
        zoomSpeed: 0.75,
        scrollSensitivity: 0.8,
      },
      shadows: true,
      modelTransform: { targetSize: 12 },
      hotspots: [],
    },

    landscape: {
      label: "Landscape",
      model: "/landscape fpr renovation 2-blender.glb",
      cameras: {
        starting: {
          position: [3, 3, -9],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
        overview: {
          position: [0, 22, 0.001],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 180,
            vertical: { up: 45, down: 45 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 0.1,
            maxDistance: Infinity,
          },
        },
        angle1: {
          position: [8, 5, -8],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
        angle2: {
          position: [-8, 5, 8],
          target: [0, 2, 0],
          viewLimits: {
            horizontal: 90,
            vertical: { up: 25, down: 15 },
          },
          zoom: {
            enableZoom: true,
            minDistance: 2,
            maxDistance: 15,
          },
        },
      },
      controls: {
        enableRotate: true,
        overviewEnablePan: true,
        zoomSpeed: 0.75,
        scrollSensitivity: 0.8,
      },
      shadows: true,
      modelTransform: { targetSize: 12 },
      hotspots: [],
    },
  },
};