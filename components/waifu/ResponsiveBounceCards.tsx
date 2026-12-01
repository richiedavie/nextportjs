"use client";

import { useEffect, useState } from "react";
import BounceCards, { type BounceCardImage } from "@/components/ui/BounceCards";

interface ResponsiveBounceCardsProps {
  images: BounceCardImage[];
}

interface LayoutConfig {
  containerWidth: number;
  containerHeight: number;
  cardSize: number;
  spread: number;
  pushDistance: number;
  borderWidth: number;
  radius: number;
}

const DESKTOP_CONFIG: LayoutConfig = {
  containerWidth: 500,
  containerHeight: 320,
  cardSize: 200,
  spread: 85,
  pushDistance: 160,
  borderWidth: 5,
  radius: 25,
};

function getConfig(width: number): LayoutConfig {
  if (width < 420) {
    return {
      containerWidth: Math.max(280, width - 32),
      containerHeight: 220,
      cardSize: 112,
      spread: 42,
      pushDistance: 72,
      borderWidth: 3,
      radius: 16,
    };
  }
  if (width < 640) {
    return {
      containerWidth: Math.min(380, width - 32),
      containerHeight: 250,
      cardSize: 132,
      spread: 52,
      pushDistance: 92,
      borderWidth: 4,
      radius: 18,
    };
  }
  if (width < 1024) {
    return {
      containerWidth: 460,
      containerHeight: 290,
      cardSize: 168,
      spread: 70,
      pushDistance: 128,
      borderWidth: 4,
      radius: 22,
    };
  }
  return DESKTOP_CONFIG;
}

export function ResponsiveBounceCards({ images }: ResponsiveBounceCardsProps) {
  const [config, setConfig] = useState<LayoutConfig>(DESKTOP_CONFIG);

  useEffect(() => {
    const update = () => setConfig(getConfig(window.innerWidth));
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <BounceCards
      images={images}
      containerWidth={config.containerWidth}
      containerHeight={config.containerHeight}
      cardSize={config.cardSize}
      spread={config.spread}
      rotation={10}
      arc={0}
      pushDistance={config.pushDistance}
      hoverScale={1.06}
      bounciness={0.6}
      animationDelay={0.5}
      animationStagger={0.06}
      borderWidth={config.borderWidth}
      borderColor="#ffffff"
      radius={config.radius}
      shadow
      enableHover
    />
  );
}

