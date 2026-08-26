"use client";

import { motion } from "framer-motion";
import { CardType } from "./types";
import { RARITY_CONFIG } from "./rarityConfig";

// ── Shared card face ─────────────────────────────────────────────────────────
// Pure/presentational — used by both the desktop fan (Card) and the mobile
// carousel (CardReveal). No local state beyond the flip animation.
export default function CardFace({
  card,
  flipped,
  width = 160,
  height = 224,
  flipDuration = 0.52,
}: {
  card: CardType;
  flipped: boolean;
  width?: number;
  height?: number;
  flipDuration?: number;
}) {
  const cfg = RARITY_CONFIG[card.rarity ?? "common"];
  return (
    <motion.div
      style={{
        width,
        height,
        position: "relative",
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ duration: flipDuration, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* ── BACK FACE ── */}
      <div
        style={{
          position: "absolute", inset: 0,
          backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
          borderRadius: "12px",
          background: `
            radial-gradient(ellipse at 25% 20%, rgba(130,75,18,0.4) 0%, transparent 55%),
            radial-gradient(ellipse at 75% 85%, rgba(90,45,8,0.45) 0%, transparent 50%),
            radial-gradient(ellipse at 60% 40%, rgba(60,28,4,0.3) 0%, transparent 60%),
            linear-gradient(160deg, #3e2108 0%, #2b1507 40%, #1e0e04 70%, #301b09 100%)
          `,
          border: "3px solid #7a5410",
          boxShadow: `
            0 12px 44px rgba(0,0,0,0.85),
            inset 0 0 0 3px #2e1804,
            inset 0 0 0 5px #8a6418,
            inset 0 0 0 8px #2e1804
          `,
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", overflow: "hidden",
        }}
      >
        <div style={{
          position: "absolute", inset: 0,
          background: `
            repeating-linear-gradient(2deg, transparent, transparent 3px, rgba(200,140,40,0.025) 3px, rgba(200,140,40,0.025) 5px),
            repeating-linear-gradient(92deg, transparent, transparent 4px, rgba(80,40,8,0.03) 4px, rgba(80,40,8,0.03) 8px)
          `,
          pointerEvents: "none",
        }} />
        <div style={{ position: "absolute", inset: 11, border: "1.5px solid #b07818", borderRadius: "7px", opacity: 0.65 }} />
        <div style={{ position: "absolute", inset: 15, border: "1px solid #7a520e", borderRadius: "5px", opacity: 0.45 }} />
        {([
          { top: 18, left: 18 }, { top: 18, right: 18 },
          { bottom: 18, left: 18 }, { bottom: 18, right: 18 },
        ] as Array<{ top?: number; left?: number; right?: number; bottom?: number }>).map((pos, i) => (
          <div key={i} style={{
            position: "absolute", ...pos,
            width: 10, height: 10, border: "1.5px solid #b07818",
            borderRadius: "2px", transform: "rotate(45deg)", opacity: 0.7,
          }} />
        ))}
        <div style={{ fontSize: "2.6rem", color: "#c08820", opacity: 0.78, lineHeight: 1, textShadow: "0 2px 10px rgba(0,0,0,0.7), 0 0 20px rgba(180,110,20,0.4)" }}>✦</div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: "0.5rem", color: "#a87018", opacity: 0.6, letterSpacing: "0.38em", marginTop: "8px", textTransform: "uppercase" }}>Arcana</div>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: "linear-gradient(90deg, transparent, #b07818, transparent)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "3px", background: "linear-gradient(90deg, transparent, #b07818, transparent)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(230,170,60,0.07) 0%, transparent 45%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />
      </div>

      {/* ── FRONT FACE ── */}
      <div
        style={{
          position: "absolute", inset: 0,
          backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
          transform: "rotateY(180deg)", borderRadius: "12px",
          background: cfg.bg, border: `2px solid ${cfg.border}`,
          boxShadow: `0 10px 40px rgba(0,0,0,0.8), 0 0 30px ${cfg.glow}`,
          display: "flex", flexDirection: "column", overflow: "hidden",
        }}
      >
        <div style={{ height: "4px", background: `linear-gradient(90deg, transparent, ${cfg.color}, transparent)` }} />
        <div style={{ margin: "8px 8px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: "0.5rem", color: cfg.color, letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.9 }}>{cfg.label}</span>
          <span style={{ fontSize: "0.9rem", color: cfg.color, opacity: 0.8 }}>{card.symbol}</span>
        </div>
        {(card.symbol !== undefined || card.rarity !== undefined) && (
          <div style={{ flex: "0 0 32px", margin: "8px", borderRadius: "6px", background: `radial-gradient(ellipse at 50% 40%, ${cfg.color}22 0%, rgba(0,0,0,0.4) 100%)`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${cfg.border}44`, position: "relative", overflow: "hidden" }}>
            {card.rarity === "legendary" && (
              <motion.div
                style={{ position: "absolute", inset: 0, background: `conic-gradient(from 0deg, transparent, ${cfg.color}33, transparent)` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />
            )}
            <span style={{ fontSize: "2.2rem", lineHeight: 1, position: "relative", zIndex: 1 }}>{card.symbol}</span>
          </div>
        )}
        <div style={{ padding: "0 10px 4px", fontFamily: "'Cinzel', serif", fontSize: "0.65rem", fontWeight: 700, color: cfg.color, letterSpacing: "0.05em", textAlign: "center", lineHeight: 1.3, textShadow: `0 0 10px ${cfg.glow}` }}>{card.name}</div>
        <div style={{ height: "1px", margin: "4px 12px", background: `linear-gradient(90deg, transparent, ${cfg.border}88, transparent)` }} />
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
          <div style={{ position: "relative", zIndex: 1, padding: "4px 10px 8px", fontFamily: "'Crimson Pro', serif", fontSize: "0.78rem", color: "#ecdcbc", lineHeight: 1.75, fontStyle: "italic", overflow: "hidden", height: "100%" }}>{card.description}</div>
        </div>
        <div style={{ height: "4px", background: `linear-gradient(90deg, transparent, ${cfg.color}, transparent)` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%)", pointerEvents: "none" }} />
      </div>
    </motion.div>
  );
}
