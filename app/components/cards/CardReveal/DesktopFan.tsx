"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { CardType, CardRevealTheme } from "../types";
import Card from "../Card";
import PlayedSummary from "./PlayedSummary";

// ── Desktop fan ───────────────────────────────────────────────────────────────
export default function DesktopFan({
  cards,
  pack,
  onReset,
  onCommit,
}: {
  cards: CardType[];
  pack: CardRevealTheme;
  onReset?: () => void;
  onCommit?: (winnerId: string) => void;
}) {
  const [fanned, setFanned] = useState(false);
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set());
  const [anyDragging, setAnyDragging] = useState(false);
  const [dropZoneReady, setDropZoneReady] = useState(false);
  const [isContainerHovered, setIsContainerHovered] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setFanned(true), 300);
    return () => clearTimeout(t);
  }, []);

  const handlePlay = (cardId: string) => {
    onCommit?.(cardId);
    setPlayedIds((prev) => new Set(Array.from(prev).concat(cardId)));
  };

  const handleDragStateChange = (isDragging: boolean, aboveThreshold: boolean) => {
    setAnyDragging(isDragging);
    setDropZoneReady(aboveThreshold);
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
      {/* Drop zone */}
      <AnimatePresence>
        {anyDragging && (
          <motion.div
            style={{
              position: "absolute",
              top: 72,
              left: "50%",
              marginLeft: -120,
              width: 240,
              height: 96,
              borderRadius: 48,
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: `2px dashed ${dropZoneReady ? pack.accentColor : "#c9a84c33"}`,
              background: dropZoneReady ? `${pack.accentColor}18` : "transparent",
            }}
            initial={{ opacity: 0, scale: 0.88, y: -8 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              boxShadow: dropZoneReady
                ? [
                    `0 0 24px ${pack.glowColor}`,
                    `0 0 52px ${pack.glowColor}`,
                    `0 0 24px ${pack.glowColor}`,
                  ]
                : "0 0 0px transparent",
            }}
            exit={{ opacity: 0, scale: 0.88, y: -8 }}
            transition={{ duration: 0.22, boxShadow: { duration: 0.7, repeat: Infinity } }}
          >
            <span
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: "0.62rem",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: dropZoneReady ? pack.accentColor : "#c9a84c44",
              }}
            >
              {dropZoneReady ? "✦ Release! ✦" : "Drop to Play"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Title */}
      <motion.div
        className="text-center mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <p
          className="font-body text-sm tracking-[0.3em] uppercase mb-2"
          style={{ color: pack.accentColor, opacity: 0.7 }}
        >
          {pack.name}
        </p>
        <h2
          className="font-display text-3xl font-black"
          style={{ color: pack.accentColor, textShadow: `0 0 30px ${pack.glowColor}` }}
        >
          Your Hand
        </h2>
      </motion.div>

      {/* Fan */}
      <motion.div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 580,
          height: 380,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          overflow: "visible",
          padding: "48px 80px",
          margin: "-48px -80px",
        }}
        onHoverStart={() => setIsContainerHovered(true)}
        onHoverEnd={() => setIsContainerHovered(false)}
      >
        {cards.map((card, i) => (
          <Card
            key={card.id}
            card={card}
            index={i}
            total={cards.length}
            isFanned={fanned}
            isPlayed={playedIds.has(card.id)}
            isAnyHovered={isContainerHovered}
            onPlay={() => handlePlay(card.id)}
            onDragStateChange={handleDragStateChange}
          />
        ))}
      </motion.div>

      {/* Hint */}
      <AnimatePresence>
        {fanned && !anyDragging && playedIds.size < cards.length && (
          <motion.p
            style={{
              marginTop: 24,
              color: "#c9a84c",
              opacity: 0.42,
              fontFamily: "'Crimson Pro', serif",
              fontSize: "0.78rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              textAlign: "center",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.42 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1.8 }}
          >
            Drag a card upward to play it
          </motion.p>
        )}
      </AnimatePresence>

      {/* Played summary */}
      <div style={{ marginTop: 16 }}>
        <PlayedSummary cards={cards} playedIds={playedIds} />
      </div>

      {/* Open Another */}
      {onReset && (
        <motion.div
          className="mt-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
        >
          <motion.button
            className="px-10 py-3 rounded-full font-serif text-sm tracking-widest uppercase"
            style={{
              background: "transparent",
              border: `2px solid ${pack.accentColor}55`,
              color: pack.accentColor,
              opacity: 0.7,
            }}
            whileHover={{ opacity: 1, borderColor: pack.accentColor }}
            whileTap={{ scale: 0.96 }}
            onClick={onReset}
          >
            Open Another
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
