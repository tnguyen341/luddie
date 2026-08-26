"use client";

import { motion } from "framer-motion";
import { CardType } from "../types";
import { RARITY_CONFIG } from "../rarityConfig";

// ── Played summary row ────────────────────────────────────────────────────────
export default function PlayedSummary({ cards, playedIds }: { cards: CardType[]; playedIds: Set<string> }) {
  const played = cards.filter((c) => playedIds.has(c.id));
  if (played.length === 0) return null;
  return (
    <motion.div
      style={{ width: "100%", maxWidth: 360, padding: "0 16px", marginBottom: 8 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <p
        style={{
          fontFamily: "'Cinzel', serif",
          fontSize: "0.5rem",
          letterSpacing: "0.25em",
          textTransform: "uppercase",
          color: "#c9a84c",
          opacity: 0.5,
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        Played
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
        {played.map((card) => {
          const cfg = RARITY_CONFIG[card.rarity ?? "common"];
          return (
            <div
              key={card.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 10px",
                borderRadius: 20,
                background: `${cfg.color}11`,
                border: `1px solid ${cfg.border}66`,
              }}
            >
              <span style={{ fontSize: "0.7rem" }}>{card.symbol}</span>
              <span
                style={{
                  fontFamily: "'Cinzel', serif",
                  fontSize: "0.55rem",
                  letterSpacing: "0.06em",
                  color: cfg.color,
                }}
              >
                {card.name}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
