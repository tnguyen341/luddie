import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { searchRestaurants } from '../lib/foursquare/client';
import { prisma } from '../lib/db/client';

async function main() {
  const places = await searchRestaurants('30301', 20);

  for (const place of places) {
    await prisma.restaurant.upsert({
      where: { placeId: place.fsq_place_id },
      update: {}, // no-op if it already exists
      create: {
        name: place.name,
        categoryId: place.categories[0]?.fsq_category_id ?? 'unknown',
        occasionTags: [], // you'll assign these manually or later logic
        placeId: place.fsq_place_id,
      },
    });
  }

  console.log(`Seeded ${places.length} restaurants.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());