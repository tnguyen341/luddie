import { getEstablished } from '../lib/db/restaurants';

async function main() {
  const results = await getEstablished(5);
  console.log('Established restaurants:', results);
}

main();