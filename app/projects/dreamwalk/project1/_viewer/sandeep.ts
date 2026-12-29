//app/projects/project4/_viewer/sandeep.ts
import type { Project3DConfig } from "./three-project";

export const sandeepProject: Project3DConfig = {
  title: "Apache Residence",
  subtitle: "Independent Residence",
  initialView: "floor-plan", 

  overview: {
    heading: "Architectural Overview",
    paragraphs: [
      "Welcome to this custom-designed independent residence. The 3D viewer now uses the final optimized room models supplied for the project.",
      "The available views include multiple bedrooms and baths, the dining area, the ground-floor hall, theatre, and bed-floor model.",
      "Each model keeps its own camera positions, view limits, zoom settings, and interaction controls so it can be calibrated independently without changing the shared viewer.",
    ],
  },

  rooms: {
    // ==========================================
    // 0. 2D INTERACTIVE FLOOR PLAN (FIRST TOGGLE)
    // ==========================================
    // In sandeep.ts, replace the "floor-plan" entry with this:

    "floor-plan": {
      label: "Floor Plan",
      isFloorPlan: true,
      floorPlan: {
        backgroundColor: "#0d0d0d", // Dark background to hide the 3D scene
        floors: [
          {
            name: "GROUND FLOOR",
            image: "/floor-plan/gf gpt.png", // Replace with actual GF image path
            viewBox: "0 0 1024 1024", // Set to actual width & height of the GF image
            regions: [
              { id: "ground-floor-hall", label: "Ground Floor Hall", points: "542,233 762,233 762,500 542,500" },
              { id: "gf-bedroom", label: "GF Bedroom", points: "549,55 543,235 695,235 698,54" },
              { id: "dining-area-1", label: "Dining Area", points: "763,500 827,501 827,617 940,616 936,231 760,232" },
              { id: "kitchen", label: "Kitchen", points: "884,233 1027,235 1031,304 1120,299 1111,161 1148,164 1136,8 880,9" },
              { id: "guest-bedroom", label: "Guest Bedroom", points: "833,622 833,622 829,924 1062,926 1057,750 939,750 936,621 833,619" },
              { id: "guest-bedroom-bath" , label: "Guest Bedroom Bath", points: "1055,619 1059,751 938,750 937,619" }
            ],
          },
          {
            name: "FIRST FLOOR",
            image: "/floor-plan/Modern Isometric Home Floor Plan.png", // Replace with actual FF image path
            viewBox: "0 0 1024 1024", // Set to actual width & height of the FF image
            regions: [
              { id: "bed-floor", label: "1st Floor Hallway", points: "838,264 648,263 647,786 727,787 727,533 838,533" },
              { id: "theatre", label: "Theatre", points: "459,264 651,262 652,536 458,537" },
              { id: "full-bedroom", label: "Master Bedroom", points: "951,782 951,955 936,958 939,988 655,991 656,946 648,945 648,784" },
              { id: "apache-uni-bedroom", label: "Kids Bedroom", points: "454,784 649,783 649,951 454,950" },
              { id: "apache-uni-bath", label: "Kids Bath", points: "457,660 645,661 647,785 455,785" },
              { id: "full-bedroom-bath", label: "Master Bath", points: "993,527 995,664 898,666 899,782 726,782 725,529" }
            ],
          }
        ]
      },
    },
    // ==========================================
    // EXTERIOR
    // ==========================================
    // "Exterior": {
    //   label: "Exterior",
    //   model: "/models/XTERIOR-optimized-2.glb",
    //   cameras: {
    //     starting: {
    //       position: [3.69, 2.20, 12.32],
    //       target: [-2.29, 2.22, 0.81],
    //       viewLimits: { horizontal: 40, vertical: { up: 15, down: 2 } },
    //       zoom: { enableZoom: true, minDistance: 1.31, maxDistance: 2.62 },
    //     },
    //     overview: {
    //       position: [3.69, 2.20, 12.32],
    //       target: [-2.29, 2.22, 0.81],
    //       viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
    //       zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
    //     },
    //     angle1: {
    //       position: [-4.35, 2.12, -2.81],
    //       target: [-2.4, 1.87, -1.32],
    //       viewLimits: { horizontal: 60, vertical: { up: 25, down: 0 } },
    //       zoom: { enableZoom: true, minDistance: 1.23, maxDistance: 2.47 },
    //     },
    //     angle2: {
    //       position: [-1.28, 1.79, -2.3],
    //       target: [-1.34, 1.78, -2.25],
    //       viewLimits: { horizontal: 60, vertical: { up: 25, down: 5 } },
    //       zoom: { enableZoom: true, minDistance: 0.05, maxDistance: 0.08 },
    //     },
    //   },
    //   controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
    //   shadows: false,
    //   modelTransform: { targetSize: 12 },
    //   hotspots: [
    //     {
    //       position: [1.98, 2.00, -2.34], 
    //       target: "bedroom-bath",
    //       label: "Go to Bathroom"
    //     },
    //     {
    //       position: [-2.15, 2.97, -1.48], 
    //       target: "dining-area-1",
    //       label: "Go to Dining Area"
    //     }
    //   ],
    // },

    // ==========================================
    // GROUND FLOOR
    // ==========================================
    "ground-floor-hall": {
      label: "Ground Floor Hall",
      model: "/models/new/GF-Hall-compressed.glb",
      cameras: {
        starting: {
          position: [-1.56, 0.59, -0.09],
          target: [-1.77, 0.27, -0.65],
          viewLimits: { horizontal: 30, vertical: { up: 5, down: 25 } },
          zoom: { enableZoom: true, minDistance: 2.74, maxDistance: 5.49 },
        },
        overview: {
          position: [-0.89, 3.70, -0.45],
          target: [-0.89, 2.00, -0.45],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 20 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-1.23, 0.61, -1.37],
          target: [-1.75, 0.30, -0.98],
          viewLimits: { horizontal: 30, vertical: { up: 3, down: 25 } },
          zoom: { enableZoom: true, minDistance: 2.42, maxDistance: 4.84 },
        },
        angle2: {
          position: [-2.10, 0.60, -1.55],
          target: [-1.69, 0.26, -1.07],
          viewLimits: { horizontal: 30, vertical: { up: 5, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.68, maxDistance: 3.35 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [
        {
          position: [-2.43, 0.35, -1.97],
          target: "gf-bedroom",
          label: "GF Bedroom"
        },
        {
          position: [-0.77, 0.58, 0.18],
          target: "dining-area-1",
          label: "Dining Area"
        }
      ],
    },

    "gf-bedroom": {
      label: "GF Bedroom",
      model: "/models/new/Gf-Bedroom.glb",
      cameras: {
        starting: {
          position: [-2.40, 0.73, -3.35],
          target: [-1.87, 0.38, -2.77],
          viewLimits: { horizontal: 20, vertical: { up: 3.5, down: 20 } },
          zoom: { enableZoom: true, minDistance: 2.74, maxDistance: 5.48 },
        },
        overview: {
          position: [-2.01, 3.72, -2.49],
          target: [-2.00, 0.16, -2.50],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-2.47, 0.59, -2.30],
          target: [-2.01, 0.22, -3.08],
          viewLimits: { horizontal: 10, vertical: { up: 1, down: 20 } },
          zoom: { enableZoom: true, minDistance: 2.03, maxDistance: 4.07 },
        },
        angle2: {
          position: [-1.76, 0.56, -3.54],
          target: [-2.05, 0.36, -3.06],
          viewLimits: { horizontal: 20, vertical: { up: 3, down: 20 } },
          zoom: { enableZoom: true, minDistance: 2.27, maxDistance: 4.55 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [
        {
          position: [-2.50, 0.53, -1.99], 
          target: "ground-floor-hall",
          label: "GF Hallway" 
        }
      ],
    },

    "dining-area-1": {
      label: "Dining Area",
      model: "/models/new/GF-Dining-area.glb",
      cameras: {
        starting: {
          position: [0.23, 0.98, -0.10],
          target: [-0.13, 0.13, -1.54],
          viewLimits: { horizontal: 40, vertical: { up: 1, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.31, maxDistance: 2.62 },
        },
        overview: {
          position: [-0.09, 3.78, 0.66],
          target: [0.62, -0.52, -0.67],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-0.01, 0.92, -0.29],
          target: [6.20, -3.19, 3.68],
          viewLimits: { horizontal: 60, vertical: { up: 0, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.13, maxDistance: 0.26 },
        },
        angle2: {
          position: [0.41, 0.66, -1.75],
          target: [0.21, -0.66, 0.69],
          viewLimits: { horizontal: 60, vertical: { up: 0, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.59, maxDistance: 1.18 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [
        { position: [-1.00, 0.57, 0.17], target: "ground-floor-hall", label: "GF Hall" },
        { position: [0.59, 0.59, -2.10], target: "kitchen", label: "Go to Kitchen" },
        { position: [0.52, 0.61, 1.67], target: "guest-bedroom", label: "Guest Bedroom" },
        { position: [1.42, 0.40, -0.98], target: "bed-floor", label: "1st Floor Hallway" }
      ],
    },

   
    // TODO: Add your Kitchen block here when the model is ready
    "kitchen": {
      label: "Kitchen",
      model: "/models/new/GF-KITCHEN-compressed.glb",
      cameras: {
        starting: {
          position: [0.77, 1.04, -3.72],
          target: [2.64, -0.44, -2.65],
          viewLimits: { horizontal: 30, vertical: { up: 1.5, down: 30 } },
          zoom: { enableZoom: true, minDistance: 1.58, maxDistance: 3.15 },
        },
        overview: {
          position: [0.81, 4.02, -2.77],
          target: [0.81, 0.45, -2.77],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [2.16, 0.73, -2.99],
          target: [1.16, 0.14, -3.21],
          viewLimits: { horizontal: 10, vertical: { up: 3, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.78, maxDistance: 3.57 },
        },
        angle2: {
          position: [2.2, 0.68, -2.48],
          target: [2.10, 0.36, -1.86],
          viewLimits: { horizontal: 40, vertical: { up: 3, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.46, maxDistance: 0.92 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [

        {
          position: [0.69, 0.43, -2.25],
          target: "dining-area-1",
          label: "Dining Area"
        }
      ],
    },
    

    "guest-bedroom": {
      label: "Guest Bedroom",
      model: "/models/new/GF-Guest-Bedroom.glb",
      cameras: {
        starting: {
          position: [1.13, 0.60, 4.01],
          target: [0.68, 0.24, 3.36],
          viewLimits: { horizontal: 30, vertical: { up: 2, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.58, maxDistance: 3.15 },
        },
        overview: {
          position: [-0.08, 4.73, 2.52],
          target: [-0.08, 1.58, 2.37],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [0.25, 0.57, 3.77],
          target: [0.35, 0.52, 3.69],
          viewLimits: { horizontal: 10, vertical: { up: 3, down: 15 } },
          zoom: { enableZoom: true, minDistance: 1.78, maxDistance: 3.57 },
        },
        angle2: {
          position: [0.55, 0.61, 2.83],
          target: [0.56, 0.44, 3.29],
          viewLimits: { horizontal: 40, vertical: { up: 3, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.46, maxDistance: 0.92 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [

        {
          position: [0.46, 0.54, 1.61],
          target: "dining-area-1",
          label: "Hallway"
        },
        {
          position: [0.82, 0.48, 1.94],
          target: "guest-bedroom-bath",
          label: "Guest Bath"
        }

      ],
    },

      "guest-bedroom-bath": {
      label: "Guest Bedroom Bath",
      model: "/models/new/GF-Guest-bedroom-bath.glb",
      cameras: {
        starting: {
          position: [1.10, 0.80, 1.97],
          target: [1.23, 0.75, 2.04],
          viewLimits: { horizontal: 30, vertical: { up: 5, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.58, maxDistance: 3.15 },
        },
        overview: {
          position: [0.88, 2.76, 2.51],
          target: [0.88, 2.00, 2.51],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [1.09, 0.78, 2.58],
          target: [1.16, 0.74, 2.52],
          viewLimits: { horizontal: 10, vertical: { up: 5, down: 15 } },
          zoom: { enableZoom: true, minDistance: 1.78, maxDistance: 3.57 },
        },
        angle2: {
          position: [1.35, 0.65, 2.01],
          target: [1.03, 0.48, 2.41],
          viewLimits: { horizontal: 40, vertical: { up: 5, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.46, maxDistance: 0.92 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [

        {

          position: [0.75, 0.51, 1.94],
          target: "guest-bedroom",
          label: "Guest Bedroom"
        }
      ],
    },

    // ==========================================
    // FIRST FLOOR
    // ==========================================
    // old model rn
    "bed-floor": {
      label: "Bed Floor",
      model: "/models/new/Hallway-(Bed-floor)-First-floor-compressed.glb",
      cameras: {
        starting: {
          position: [0.16, 3.17, -2.61],
          target: [0.90, 1.74, -0.39],
          viewLimits: { horizontal: 30, vertical: { up: 1, down: 23 } },
          zoom: { enableZoom: true, minDistance: 1.23, maxDistance: 2.46 },
        },
        overview: {
          position: [0.19, 8.18, 1.13],
          target: [0.19, 2.07, 0.06],
          viewLimits: { horizontal: 80, vertical: { up: 30, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [1.43, 3.31, -0.20],
          target: [0.04, 2.36, -1.36],
          viewLimits: { horizontal: 15, vertical: { up: 1, down: 20 } },
          zoom: { enableZoom: true, minDistance: 1.23, maxDistance: 2.46 },
        },
        angle2: {
          position: [-0.19, 3.42, 2.07],
          target: [-0.63, 2.59, 3.61],
          viewLimits: { horizontal: 40, vertical: { up: 1, down: 20 } },
          zoom: { enableZoom: true, minDistance: 1.31, maxDistance: 2.62 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.65, scrollSensitivity: 0.7 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [
        { position: [-0.39, 2.89, 3.46], target: "full-bedroom", label: "Master Bedroom" },
        { position: [-0.76, 2.86, 3.13], target: "apache-uni-bedroom", label: "Uni Bedroom" },
        { position: [-0.82, 2.83, -0.89], target: "theatre", label: "Theatre" },
        { position: [1.84, 2.77, -1.21], target: "dining-area-1", label: "Downstairs" }
      ],
    },

    // old model rn
    "theatre": {
      label: "Theatre",
      model: "/models/new/Theatre-First-floor-compressed.glb",
      cameras: {
        starting: {
          position: [-2.57, 0.91, -2.39],
          target: [-1.73, 0.17, -1.11],
          viewLimits: { horizontal: 20, vertical: { up: 1, down: 25 } },
          zoom: { enableZoom: true, minDistance: 2.14, maxDistance: 4.28 },
        },
        overview: {
          position: [-0.93, 4.51, -1.92],
          target: [-0.92, 0.01, -1.20],
          viewLimits: { horizontal: 50, vertical: { up: 20, down: 20 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-1.17, 0.63, -0.22],
          target: [-2.06, 0.14, -0.95],
          viewLimits: { horizontal: 30, vertical: { up: 3, down: 23 } },
          zoom: { enableZoom: true, minDistance: 1.9, maxDistance: 3.79 },
        },
        angle2: {
          position: [-1.40, 0.92, -2.47],
          target: [-1.74, 0.15, -0.86],
          viewLimits: { horizontal: 30, vertical: { up: 2, down: 20 } },
          zoom: { enableZoom: true, minDistance: 2.14, maxDistance: 4.28 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.7, scrollSensitivity: 0.75 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [
        { position: [-0.65, 0.57, -0.73], target: "bed-floor", label: "Go to Hallway" }
      ],
    },

    // old model rn
    "full-bedroom": {
      label: "Master Bedroom",
      model: "/models/new/Master-Bedroom-First-floor-compressed.glb",
      cameras: {
        starting: {
          position: [2.22, 1.07, 4.79],
          target: [-1.22, -1.24, 2.88],
          viewLimits: { horizontal: 40, vertical: { up: 1.7, down: 20 } },
          zoom: { enableZoom: true, minDistance: 1.31, maxDistance: 2.62 },
        },
        overview: {
          position: [1.10, 4.83, 3.80],
          target: [1.10, 2.91, 3.90],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-0.27, 0.84, 4.42],
          target: [0.96, -0.39, 2.24],
          viewLimits: { horizontal: 20, vertical: { up: 2, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.23, maxDistance: 2.47 },
        },
        angle2: {
          position: [1.04, 1.03, 3.83],
          target: [3.60, -1.16, 4.99],
          viewLimits: { horizontal: 60, vertical: { up: 5, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.05, maxDistance: 0.08 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [
        { position: [-0.34, 0.76, 3.13], target: "bed-floor", label: "HALLWAY" },
        { position: [0.42, 0.70, 3.24], target: "bedroom-bath", label: "Master bath" }
      ],
    },

    // old model rn
    "bedroom-bath": {
      label: "Master Bath",
      model: "/models/new/Master-Bath-First-floor-compressed.glb",
      cameras: {
        starting: {
          position: [1.54, 0.82, 1.83],
          target: [0.50, -0.19, 3.82],
          // position: [-1.74, 3.65, -3.69],
          // target: [1.98, 2.00, -2.34],
          viewLimits: { horizontal: 40, vertical: { up: 2, down: 20 } },
          zoom: { enableZoom: true, minDistance: 1.23, maxDistance: 2.46 },
        },
        overview:{
          position: [0.30, 4.56, 2.15],
          target: [0.95, 0.33, 2.10],
          viewLimits: { horizontal: 50, vertical: { up: 20, down: 20 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1:{
          position: [1.71, 1.05, 0.71],
          target: [3.13, -0.31, 1.63],
          viewLimits: { horizontal: 30, vertical: { up: 1, down: 1 } },
          zoom: { enableZoom: true, minDistance: 1.23, maxDistance: 2.46 },
        },
        angle2: {
          position: [1.50, 0.75, 0.85],
          target: [0.25, 0.32, 2.08],
          viewLimits: { horizontal: 20, vertical: { up: 13, down: 10 } },
          zoom: { enableZoom: true, minDistance: 0.16, maxDistance: 0.33 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [

        {
          position: [0.38, 0.53, 3.21],
          target: "full-bedroom",
          label: "Master Bedroom"
        }
      
      ],
    },

      "apache-uni-bedroom": {
      label: "Kids Bedroom",
      model: "/models/new/Kids-Bedroom-First-floor-compressed.glb",
      cameras: {
        starting: {
          position: [-2.25, 0.79, 4.61],
          target: [-0.18, -0.73, 2.46],
          viewLimits: { horizontal: 30, vertical: { up: 3, down: 25 } },
          zoom: { enableZoom: true, minDistance: 1.58, maxDistance: 3.15 },
        },
        overview: {
          position: [-1.76, 5.02, 3.27],
          target: [-1.76, 2.07, 3.00],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-1.18, 0.77, 3.58],
          target: [-1.39, 0.63, 3.79],
          viewLimits: { horizontal: 10, vertical: { up: 5, down: 15 } },
          zoom: { enableZoom: true, minDistance: 1.78, maxDistance: 3.57 },
        },
        angle2: {
          position: [-1.52, 0.80, 4.57],
          target: [-1.56, 0.53, 4.00],
          viewLimits: { horizontal: 40, vertical: { up: 5, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.46, maxDistance: 0.92 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [

        {
          position: [-0.81, 0.71, 2.88],
          target: "bed-floor",
          label: "Hallway"
        },

        {
          position: [-1.90, 0.57, 2.00],
          target: "apache-uni-bath",
          label: "kids Bath"
        }
      ],
    },

    "apache-uni-bath": {
      label: "Kids Bedroom Bath",
      model: "/models/new/Kids-Bedroom-Bath-First-floor-compressed.glb",
      cameras: {
        starting: {
          position: [-2.82, 1.29, 1.99],
          target: [-0.97, -0.04, 2.99],
          viewLimits: { horizontal: 10, vertical: { up: 6, down: 25 } },
          zoom: { enableZoom: true, minDistance: 2.74, maxDistance: 5.49 },
        },
        overview: {
          position: [-2.28, 3.33, 2.47],
          target: [-2.28, 2.00, 2.47],
          viewLimits: { horizontal: 60, vertical: { up: 25, down: 25 } },
          zoom: { enableZoom: true, minDistance: 0.1, maxDistance: Infinity },
        },
        angle1: {
          position: [-2.07, 1.03, 2.81],
          target: [-2.09, 1.02, 2.81],
          viewLimits: { horizontal: 10, vertical: { up: 6, down: 25 } },
          zoom: { enableZoom: true, minDistance: 2.58, maxDistance: 5.16 },
        },
        angle2: {
          position: [-2.24, 1.18, 2.35],
          target: [-3.36, 0.72, 2.66],
          viewLimits: { horizontal: 0, vertical: { up: 8, down: 20 } },
          zoom: { enableZoom: true, minDistance: 2.01, maxDistance: 4.03 },
        },
      },
      controls: { enableRotate: true, overviewEnablePan: true, zoomSpeed: 0.75, scrollSensitivity: 0.8 },
      shadows: false,
      modelTransform: { targetSize: 12 },
      hotspots: [

        {

          position: [-1.79, 0.56, 1.99],
          target: "apache-uni-bedroom",
          label: "Kids Bedroom"
        }
      ],
    },
  },
};