const FOURSQUARE_BASE_URL = 'https://places-api.foursquare.com/places/search';

interface FoursquarePlace {
  fsq_place_id: string;
  name: string;
  categories: { fsq_category_id: string; name: string }[];
  latitude: number;
  longitude: number;
}

export async function searchRestaurants(near: string, limit = 20): Promise<FoursquarePlace[]> {
  const params = new URLSearchParams({
    near,
    query: 'restaurant',
    limit: limit.toString(),
  });

  const response = await fetch(`${FOURSQUARE_BASE_URL}?${params}`, {
    headers: {
      'Authorization': `Bearer ${process.env.FOURSQUARE_API_KEY}`,
      'X-Places-Api-Version': '2025-06-17',
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Foursquare API error: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.results;
}