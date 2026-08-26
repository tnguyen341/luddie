"use client";

import { CardType, CardRevealTheme } from "../types";
import DesktopFan from "./DesktopFan";
import MobileCarousel from "./MobileCarousel";
import { DEFAULT_THEME } from "./theme";
import { useIsDesktop } from "./utils";

// ── Entry point ───────────────────────────────────────────────────────────────
interface CardRevealProps {
  cards: CardType[];
  pack?: CardRevealTheme;
  onReset?: () => void;
  onCommit?: (winnerId: string) => void;
}

export default function CardReveal({ cards, pack = DEFAULT_THEME, onReset, onCommit }: CardRevealProps) {
  const isDesktop = useIsDesktop();

  return isDesktop ? (
    <DesktopFan cards={cards} pack={pack} onReset={onReset} onCommit={onCommit} />
  ) : (
    <MobileCarousel cards={cards} pack={pack} onReset={onReset} onCommit={onCommit} />
  );
}
