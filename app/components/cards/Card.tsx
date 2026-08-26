"use client";

import {
  motion,
  AnimatePresence,
  PanInfo,
  useMotionValue,
  animate as fmAnimate,
} from "framer-motion";
import { CardType } from "./types";
import { RARITY_CONFIG } from "./rarityConfig";
import CardFace from "./CardFace";
import { useEffect, useState } from "react";

interface CardProps {
  card: CardType;
  index: number;
  total: number;
  isFanned: boolean;
  isPlayed: boolean;
  isAnyHovered?: boolean;
  onPlay: () => void;
  onDragStateChange: (isDragging: boolean, aboveThreshold: boolean) => void;
}

function getFlatTransform(index: number, total: number) {
  const spacing = 180;
  const mid = (total - 1) / 2;
  const x = (index - mid) * spacing;
  return { x, y: 0 };
}

function getFanTransform(index: number, total: number) {
  const totalSpreadDeg = Math.min(total * 14, 78);
  const mid = (total - 1) / 2;
  const offset = index - mid;
  const angleDeg = total > 1 ? offset * (totalSpreadDeg / (total - 1)) : 0;
  const angleRad = (angleDeg * Math.PI) / 180;
  const arcRadius = 360;
  const x = arcRadius * Math.sin(angleRad) * 0.62;
  const y = arcRadius * (1 - Math.cos(angleRad));
  return { rotate: angleDeg, x, y };
}

const PLAY_ZONE = 0.45; // top 45% of viewport triggers play

// ── Desktop fan card ─────────────────────────────────────────────────────────
export default function Card({
  card, index, total, isFanned, isPlayed, isAnyHovered = false, onPlay, onDragStateChange,
}: CardProps) {
  const [flipped, setFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [aboveThreshold, setAboveThreshold] = useState(false);
  const [isBursting, setIsBursting] = useState(false);
  const [willChange, setWillChange] = useState<"auto" | "transform">("auto");

  const cfg = RARITY_CONFIG[card.rarity ?? "common"];
  const fan = getFanTransform(index, total);
  const flat = getFlatTransform(index, total);

  const mx = useMotionValue(0);
  const my = useMotionValue(50);
  const mScale = useMotionValue(0.82);
  const mOpacity = useMotionValue(0);
  const mRotate = useMotionValue(0);

  useEffect(() => {
    if (isFanned && !flipped) {
      const t = setTimeout(() => setFlipped(true), 500 + index * 140);
      return () => clearTimeout(t);
    }
  }, [isFanned, flipped, index]);

  useEffect(() => {
    if (!isFanned) {
      mx.set(0); my.set(50); mScale.set(0.82); mOpacity.set(0); mRotate.set(0);
      return;
    }
    setWillChange("transform");
    const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];
    const delay = index * 0.1;
    const controls = [
      fmAnimate(mx, fan.x, { duration: 0.72, delay, ease }),
      fmAnimate(my, fan.y, { duration: 0.72, delay, ease }),
      fmAnimate(mScale, 1, { duration: 0.72, delay, ease }),
      fmAnimate(mOpacity, 1, { duration: 0.72, delay, ease }),
      fmAnimate(mRotate, fan.rotate, { duration: 0.72, delay, ease }),
    ];
    const wc = setTimeout(() => setWillChange("auto"), (0.72 + delay) * 1000 + 100);
    return () => { controls.forEach(c => c.stop()); clearTimeout(wc); };
  }, [isFanned, fan.x, fan.y, fan.rotate]);

  useEffect(() => {
    if (!isFanned || isDragging) return;
    const ease: [number, number, number, number] = [0.16, 1, 0.3, 1];
    if (isAnyHovered) {
      fmAnimate(mx, flat.x, { duration: 0.28, ease });
      fmAnimate(my, flat.y, { duration: 0.28, ease });
      fmAnimate(mRotate, 0, { duration: 0.28, ease });
      fmAnimate(mScale, 1, { duration: 0.28, ease });
    } else {
      fmAnimate(mx, fan.x, { duration: 0.28, ease });
      fmAnimate(my, fan.y, { duration: 0.28, ease });
      fmAnimate(mRotate, fan.rotate, { duration: 0.28, ease });
      fmAnimate(mScale, 1, { duration: 0.28, ease });
    }
  }, [isAnyHovered]);

  const handleDragStart = () => {
    setIsDragging(true);
    setWillChange("transform");
    fmAnimate(mRotate, 0, { duration: 0.12, ease: "easeOut" });
    fmAnimate(mScale, 1.12, { duration: 0.15, ease: "easeOut" });
    onDragStateChange(true, false);
  };

  const handleDrag = (_: PointerEvent, info: PanInfo) => {
    const above = info.point.y < window.innerHeight * PLAY_ZONE;
    if (above !== aboveThreshold) {
      setAboveThreshold(above);
      onDragStateChange(true, above);
    }
  };

  const handleDragEnd = (_: PointerEvent, info: PanInfo) => {
    const shouldPlay = info.point.y < window.innerHeight * PLAY_ZONE;
    setIsDragging(false);
    setAboveThreshold(false);
    onDragStateChange(false, false);

    if (shouldPlay) {
      setIsBursting(true);
      const ease = [0.4, 0, 1, 1] as const;
      fmAnimate(mOpacity, 0, { duration: 0.4, ease });
      fmAnimate(mScale, 0.8, { duration: 0.4, ease });
      fmAnimate(my, my.get() - 800, { duration: 0.4, ease });
      fmAnimate(mx, mx.get() * 0.3, { duration: 0.32 });
      setTimeout(() => { setIsBursting(false); onPlay(); }, 450);
    } else {
      const spring = { type: "spring" as const, stiffness: 500, damping: 38 };
      fmAnimate(mx, fan.x, spring);
      fmAnimate(my, fan.y, spring);
      fmAnimate(mRotate, fan.rotate, spring);
      fmAnimate(mScale, 1, spring);
      setTimeout(() => setWillChange("auto"), 700);
    }
  };

  const zVariants = {
    default: { zIndex: isPlayed ? 0 : index + 2 },
    dragging: { zIndex: 100 },
  };

  return (
    <motion.div
      className="absolute select-none"
      variants={zVariants}
      animate={isDragging ? "dragging" : "default"}
      style={{
        width: 160, height: 224,
        x: mx, y: my, scale: mScale, opacity: mOpacity,
        cursor: isDragging ? "grabbing" : "grab",
        touchAction: "none", willChange,
      }}
      drag={!isFanned || isPlayed ? false : true}
      dragMomentum={false}
      dragElastic={0}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
    >
      {/* Rotation wrapper — isolated from draggable so drag tracks 1:1 */}
      <motion.div style={{ width: "100%", height: "100%", transformOrigin: "bottom center", rotate: mRotate }}>
        <CardFace card={card} flipped={flipped} width={160} height={224} />
      </motion.div>

      <AnimatePresence>
        {aboveThreshold && (
          <motion.div
            style={{ position: "absolute", inset: -8, borderRadius: 18, border: `2px solid ${cfg.color}`, boxShadow: `0 0 30px ${cfg.glow}, 0 0 70px ${cfg.glow}66`, pointerEvents: "none" }}
            initial={{ opacity: 0 }} animate={{ opacity: [0.7, 1, 0.7] }} exit={{ opacity: 0 }}
            transition={{ duration: 0.45, repeat: Infinity }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isBursting && (
          <motion.div
            style={{ position: "absolute", inset: -28, borderRadius: 28, background: `radial-gradient(circle, ${cfg.color}cc 0%, ${cfg.color}44 40%, transparent 70%)`, pointerEvents: "none", zIndex: 150 }}
            initial={{ opacity: 1, scale: 0.3 }} animate={{ opacity: 0, scale: 3.5 }}
            transition={{ duration: 0.6, ease: [0, 0.5, 0.8, 1] }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
