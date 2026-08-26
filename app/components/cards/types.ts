export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface CardType {
  id: string;
  name: string;
  description: string;
  category: string;
  // Arcana-specific fields — optional; idea cards leave these unset
  rarity?: Rarity;
  symbol?: string;
}

export interface Pack {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  glowColor: string;
  symbol: string;
  gradient: string;
}

// The subset of Pack that CardReveal actually renders with. Kept separate
// from Pack (the catalog/domain object) so consumers don't have to fabricate
// id/description/symbol/gradient just to theme the reveal — any Pack still
// satisfies this structurally, so existing callers pass one unchanged.
export interface CardRevealTheme {
  name: string;
  accentColor: string;
  glowColor: string;
}
