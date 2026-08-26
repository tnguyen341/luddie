"use client";

import {
  motion,
  AnimatePresence,
  PanInfo,
  useMotionValue,
  animate as fmAnimate,
} from "framer-motion";
import { useEffect, useState } from "react";
import { CardType, CardRevealTheme } from "../types";
import CardFace from "../CardFace";
import PlayedSummary from "./PlayedSummary";
import { CARD_W, CARD_H, getSnapX, findNextUnplayed } from "./utils";

// ── Mobile carousel ───────────────────────────────────────────────────────────
export default function MobileCarousel({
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [flippedIds, setFlippedIds] = useState<Set<string>>(new Set());
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set());
  const [revealAll, setRevealAll] = useState(false);

  const carouselX = useMotionValue(getSnapX(0));
  const overlayY = useMotionValue(0);
  const overlayOp = useMotionValue(0);
  const overlayScale = useMotionValue(0.92);

  // Animate overlay in on mount
  useEffect(() => {
    fmAnimate(overlayOp, 1, { duration: 0.22 });
    fmAnimate(overlayScale, 1, { duration: 0.22 });
  }, []);

  // Snap carousel + fade in overlay whenever activeIndex changes
  useEffect(() => {
    fmAnimate(carouselX, getSnapX(activeIndex), {
      type: "spring",
      stiffness: 400,
      damping: 40,
    });
    overlayY.set(0);
    overlayOp.set(0);
    overlayScale.set(0.92);
    fmAnimate(overlayOp, 1, { duration: 0.22 });
    fmAnimate(overlayScale, 1, { duration: 0.22 });
  }, [activeIndex]);

  const handleRevealAll = () => {
    setRevealAll(true);
    setFlippedIds(new Set(cards.map((c) => c.id)));
  };

  // ── Carousel drag ──
  const handleCarouselDragEnd = (_: PointerEvent, info: PanInfo) => {
    const vx = info.velocity.x;
    let target = activeIndex;

    if (Math.abs(vx) > 300) {
      target =
        vx < 0
          ? Math.min(activeIndex + 1, cards.length - 1)
          : Math.max(activeIndex - 1, 0);
    } else {
      const cx = carouselX.get();
      let nearestDist = Infinity;
      cards.forEach((_, i) => {
        const dist = Math.abs(cx - getSnapX(i));
        if (dist < nearestDist) {
          nearestDist = dist;
          target = i;
        }
      });
    }

    if (target === activeIndex) {
      // Same card — just re-snap in case of drift
      fmAnimate(carouselX, getSnapX(activeIndex), {
        type: "spring",
        stiffness: 400,
        damping: 40,
      });
    } else {
      setActiveIndex(target);
    }
  };

  // ── Active card tap = flip ──
  const handleOverlayTap = () => {
    const id = cards[activeIndex]?.id;
    if (!id || playedIds.has(id)) return;
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ── Active card swipe-up = play ──
  const handleOverlayDragEnd = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.y < -80) {
      const ease = [0.4, 0, 1, 1] as const;
      fmAnimate(overlayY, overlayY.get() - 800, { duration: 0.4, ease });
      fmAnimate(overlayOp, 0, { duration: 0.38, ease });
      fmAnimate(overlayScale, 0.8, { duration: 0.4, ease });

      const playedId = cards[activeIndex].id;
      setTimeout(() => {
        onCommit?.(playedId);
        setPlayedIds((prev) => {
          const next = new Set(Array.from(prev).concat(playedId));
          const nextIdx = findNextUnplayed(activeIndex, cards, next);
          setActiveIndex(nextIdx);
          return next;
        });
      }, 440);
    } else {
      fmAnimate(overlayY, 0, { type: "spring", stiffness: 400, damping: 36 });
    }
  };

  const activeCard = cards[activeIndex];
  const activeIsPlayed = playedIds.has(activeCard?.id);
  const isFlippedActive = flippedIds.has(activeCard?.id) || revealAll;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Title */}
      <motion.div
        style={{ textAlign: "center", paddingTop: 48, marginBottom: 20 }}
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p
          style={{
            fontFamily: "'Crimson Pro', serif",
            fontSize: "0.75rem",
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: pack.accentColor,
            opacity: 0.7,
            marginBottom: 6,
          }}
        >
          {pack.name}
        </p>
        <h2
          style={{
            fontFamily: "'Cinzel Decorative', cursive",
            fontSize: "1.5rem",
            fontWeight: 900,
            color: pack.accentColor,
            textShadow: `0 0 30px ${pack.glowColor}`,
          }}
        >
          Your Hand
        </h2>
      </motion.div>

      {/* Track + overlay wrapper */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: CARD_H + 48,
          overflow: "visible",
          flexShrink: 0,
        }}
      >
        {/* Carousel track — drag="x" */}
        <motion.div
          drag="x"
          dragElastic={0.1}
          dragMomentum={false}
          dragConstraints={{
            left: getSnapX(cards.length - 1) - CARD_W * 0.5,
            right: getSnapX(0) + CARD_W * 0.5,
          }}
          onDragEnd={handleCarouselDragEnd}
          style={{
            x: carouselX,
            position: "absolute",
            top: 16,
            left: 0,
            display: "flex",
            gap: 24,
          }}
        >
          {cards.map((card, i) => {
            const isActive = i === activeIndex;
            const isPlayed = playedIds.has(card.id);
            const isFlipped = flippedIds.has(card.id) || revealAll;

            return (
              <motion.div
                key={card.id}
                animate={{
                  opacity: isActive ? 0 : isPlayed ? 0.15 : 0.6,
                  scale: isActive ? 1 : 0.88,
                }}
                transition={{ duration: 0.2 }}
                style={{
                  width: CARD_W,
                  height: CARD_H,
                  flexShrink: 0,
                  position: "relative",
                  cursor: "pointer",
                }}
                onTap={() => {
                  if (!isActive) setActiveIndex(i);
                }}
              >
                <CardFace card={card} flipped={isFlipped} width={CARD_W} height={CARD_H} />
                {isPlayed && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 12,
                      background: "rgba(0,0,0,0.55)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Cinzel', serif",
                        fontSize: "0.5rem",
                        letterSpacing: "0.2em",
                        color: "#c9a84c",
                        textTransform: "uppercase",
                        opacity: 0.6,
                      }}
                    >
                      Played
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Active card overlay — drag="y", centred at fixed screen position */}
        {activeCard && !activeIsPlayed && (
          <motion.div
            style={{
              position: "absolute",
              left: "50%",
              marginLeft: -CARD_W / 2,
              top: 16,
              width: CARD_W,
              height: CARD_H,
              y: overlayY,
              opacity: overlayOp,
              scale: overlayScale,
              zIndex: 20,
              cursor: "grab",
              touchAction: "none",
            }}
            drag="y"
            dragConstraints={{ top: -900, bottom: 80 }}
            dragElastic={0.05}
            dragMomentum={false}
            onDragEnd={handleOverlayDragEnd}
            onTap={handleOverlayTap}
          >
            <CardFace
              card={activeCard}
              flipped={isFlippedActive}
              width={CARD_W}
              height={CARD_H}
            />
            {/* Swipe hint */}
            <AnimatePresence>
              {isFlippedActive && (
                <motion.div
                  style={{
                    position: "absolute",
                    bottom: -26,
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    pointerEvents: "none",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.45 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <span
                    style={{
                      fontFamily: "'Crimson Pro', serif",
                      fontSize: "0.65rem",
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                      color: "#c9a84c",
                    }}
                  >
                    ↑ Swipe up to play
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Dot indicators */}
      <div style={{ display: "flex", gap: 6, marginTop: 36, marginBottom: 16 }}>
        {cards.map((card, i) => (
          <motion.div
            key={card.id}
            animate={{
              width: i === activeIndex ? 18 : 6,
              opacity: playedIds.has(card.id) ? 0.2 : i === activeIndex ? 1 : 0.35,
              background: i === activeIndex ? pack.accentColor : "#c9a84c",
            }}
            transition={{ duration: 0.18 }}
            style={{ height: 6, borderRadius: 3, cursor: "pointer" }}
            onClick={() => setActiveIndex(i)}
          />
        ))}
      </div>

      {/* Reveal All */}
      <AnimatePresence>
        {!revealAll && (
          <motion.button
            style={{
              marginBottom: 12,
              padding: "8px 24px",
              borderRadius: 20,
              background: "transparent",
              border: `1px solid ${pack.accentColor}66`,
              color: pack.accentColor,
              fontFamily: "'Cinzel', serif",
              fontSize: "0.6rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRevealAll}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            exit={{ opacity: 0 }}
          >
            Reveal All
          </motion.button>
        )}
      </AnimatePresence>

      {/* Played summary */}
      <PlayedSummary cards={cards} playedIds={playedIds} />

      {/* Open Another */}
      {onReset && (
        <motion.button
          style={{
            marginTop: 16,
            marginBottom: 40,
            padding: "10px 32px",
            borderRadius: 24,
            background: "transparent",
            border: `2px solid ${pack.accentColor}55`,
            color: pack.accentColor,
            fontFamily: "'Cinzel', serif",
            fontSize: "0.65rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
          whileHover={{ opacity: 1 }}
          whileTap={{ scale: 0.96 }}
          onClick={onReset}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 1.0 }}
        >
          Open Another
        </motion.button>
      )}
    </div>
  );
}
