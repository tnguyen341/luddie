import { getEstablished } from "@/lib/db/restaurants";
import CardReveal from "./components/cards/CardReveal";

export default async function page() {

  const CARD_LIMIT = 3
  const establishedTier = getEstablished(CARD_LIMIT);

  // TODO: finish these handlers in the db
  // const midTier = getMidTier(CARD_LIMIT)
  // const wildCardTier = getWildCard(CARD_Limit) 



  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <CardReveal />
      </main>
    </div>
  );
}
