"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AeroShards, { type AeroShardsProps } from "@/components/ui/AeroShards";
import ShapeGrid from "@/components/ui/ShapeGrid";

type QualityProfile = Pick<
  AeroShardsProps,
  | "count"
  | "shardSize"
  | "dpr"
  | "depthOfField"
  | "glow"
  | "grain"
  | "markers"
  | "mouseInteraction"
  | "pulseOnClick"
  | "holdToGather"
>;

function getQualityProfile(): QualityProfile {
  const width = window.innerWidth;
  const isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const lowCores =
    typeof navigator !== "undefined" &&
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;

  if (width < 768 || isCoarsePointer) {
    return {
      count: lowCores ? 200 : 280,
      shardSize: 1.25,
      dpr: 0.85,
      depthOfField: 0,
      glow: 0,
      grain: 0,
      markers: "none",
      mouseInteraction: false,
      pulseOnClick: false,
      holdToGather: false,
    };
  }

  if (width < 1024) {
    return {
      count: 650,
      shardSize: 1.1,
      dpr: 1.25,
      depthOfField: 0.35,
      glow: 0.2,
      grain: 0.04,
      markers: "plus",
      mouseInteraction: true,
      pulseOnClick: true,
      holdToGather: true,
    };
  }

  return {
    count: 1300,
    shardSize: 1,
    dpr: 1.75,
    depthOfField: 0.75,
    glow: 0.35,
    grain: 0.06,
    markers: "plus",
    mouseInteraction: true,
    pulseOnClick: true,
    holdToGather: true,
  };
}

/**
 * Full-page fixed background for the portfolio landing page using AeroShards (WebGPU).
 * Automatically scales GPU workload down on mobile/touch devices to keep scrolling smooth,
 * syncs with the light/dark theme toggle, falls back to ShapeGrid if WebGPU is unavailable,
 * and skips rendering on /waifu.
 */
export function BackgroundGrid() {
  const pathname = usePathname();
  const [fallback, setFallback] = useState(false);
  const [lightMode, setLightMode] = useState(false);
  const [profile, setProfile] = useState<QualityProfile | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setLightMode(root.classList.contains("theme-light"));
    const syncProfile = () => setProfile(getQualityProfile());

    syncTheme();
    syncProfile();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", syncProfile, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncProfile);
    };
  }, []);

  const handleError = useCallback(() => {
    setFallback(true);
  }, []);

  if (pathname === "/waifu") return null;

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

  if (!profile) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <AeroShards
        shardColor="#8a8f98"
        accentColor="#ffffff"
        backgroundColor="transparent"
        lightMode={lightMode}
        placement="full"
        material="glass"
        vignette={0.3}
        count={profile.count}
        shardSize={profile.shardSize}
        dpr={profile.dpr}
        depthOfField={profile.depthOfField}
        glow={profile.glow}
        grain={profile.grain}
        markers={profile.markers}
        mouseInteraction={profile.mouseInteraction}
        pulseOnClick={profile.pulseOnClick}
        holdToGather={profile.holdToGather}
        onError={handleError}
      />
    </div>
  );
}
