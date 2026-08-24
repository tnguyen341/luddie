import { prisma } from './client';

// Established slot: high rating, high games_played, ordered by rating desc
export async function getEstablished(limit = 1, occasion?: string, ) {
  // TODO: query restaurants where gamesPlayed > 20,
  // optionally filtered by occasionTags containing `occasion`,
  // ordered by rating descending, limited to `limit`

  const results = await prisma.restaurant.findMany({
    where: {
      occasionTags: { has: occasion },
      gamesPlayed: {
        gt: 20
      }
    },
    orderBy: {
      rating: 'desc'
    },
    take: limit
  });

  return results;
}

// Mid slot: moderate games_played, not drafted recently
export async function getMid(occasion?: string, limit = 1) {
  // TODO: gamesPlayed between 5 and 20,
  // ordered by... (your call — rating desc is reasonable)
}

// Wildcard slot: low games_played, least-recently-drafted first
export async function getWildcard(occasion?: string, limit = 1) {
  // TODO: gamesPlayed < 5,
  // ordered by lastDraftedAt ascending (nulls first — never-drafted goes first)
}