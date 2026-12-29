"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

const hiddenRoutes = [
  "/projects/dreamwalk/project1",
  "/projects/dreamwalk/project2",
  "/projects/dreamwalk/project3",
  "/projects/dreamwalk/project4",
  "/projects/dreamwalk/calibrate",
  "/2d-calibrate",
];

export default function ConditionalNavbar() {
  const pathname = usePathname();

  const hideNavbar = hiddenRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );

  if (hideNavbar) return null;

  return <Navbar />;
}