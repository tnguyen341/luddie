"use client";

import { useEffect, useState } from "react";
import { CardType } from "../types";

// ── SSR-safe desktop hook ─────────────────────────────────────────────────────
export function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

// ── Carousel constants ────────────────────────────────────────────────────────
export const CARD_W = 200;
export const CARD_H = 280;
export const SLOT = CARD_W + 24; // 224px centre-to-centre

export function getSnapX(idx: number): number {
  const vw = typeof window !== "undefined" ? window.innerWidth : 375;
  return vw / 2 - SLOT * idx - CARD_W / 2;
}

export function findNextUnplayed(
  currentIdx: number,
  cards: CardType[],
  playedIds: Set<string>
): number {
  for (let i = currentIdx + 1; i < cards.length; i++) {
    if (!playedIds.has(cards[i].id)) return i;
  }
  for (let i = currentIdx - 1; i >= 0; i--) {
    if (!playedIds.has(cards[i].id)) return i;
  }
  return Math.min(currentIdx, cards.length - 1);
}
