"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import ShapeGrid from "@/components/ui/ShapeGrid";

const AeroShards = dynamic(() => import("@/components/ui/AeroShards"), {
  ssr: false,
});

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return true;
  const smallViewport = window.innerWidth < 768;
  const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const noHover = window.matchMedia?.("(hover: none)").matches ?? false;
  const mobileUA =
    typeof navigator !== "undefined" &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
      navigator.userAgent
    );
  return smallViewport || coarsePointer || noHover || mobileUA;
}

/**
 * Full-page fixed background for the portfolio landing page using AeroShards (WebGPU).
 * Automatically disabled on mobile devices so phones get a pure solid background
 * with zero WebGPU/canvas overhead and without downloading the vgpu bundle.
 * Falls back to ShapeGrid on desktop browsers without WebGPU, and skips /waifu.
 */
export function BackgroundGrid() {
  const pathname = usePathname();
  const [isDesktop, setIsDesktop] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [lightMode, setLightMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setLightMode(root.classList.contains("theme-light"));
    const syncDevice = () => setIsDesktop(!isMobileDevice());

    syncTheme();
    syncDevice();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", syncDevice, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncDevice);
    };
  }, []);

  const handleError = useCallback(() => {
    setFallback(true);
  }, []);

  if (pathname === "/waifu" || !isDesktop) return null;

  if (fallback) {
    return (
      <div className="bg-shape-grid-fallback fixed inset-0 z-0 pointer-events-auto">
        <ShapeGrid
          speed={0.3}
          squareSize={40}
          direction="diagonal"
          borderColor="rgba(255, 255, 255, 0.06)"
          hoverFillColor="rgba(255, 255, 255, 0.04)"
          shape="square"
          hoverTrailAmount={5}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <AeroShards
        shardColor="#8a8f98"
        accentColor="#ffffff"
        backgroundColor="transparent"
        lightMode={lightMode}
        placement="full"
        material="glass"
        markers="plus"
        count={1300}
        depthOfField={0.75}
        vignette={0.3}
        mouseInteraction
        pulseOnClick
        holdToGather
        onError={handleError}
      />
    </div>
  );
}
