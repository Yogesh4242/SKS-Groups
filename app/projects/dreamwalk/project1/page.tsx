//app/projects/project4/page.tsx
"use client";

import Project3DViewer from "./_viewer/Project3DViewer";
import { sandeepProject } from "./_viewer/sandeep";

export default function Project4() {
  return <Project3DViewer project={sandeepProject} />;
}