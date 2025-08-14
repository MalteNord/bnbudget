export const runtime = "nodejs";

import { Suspense } from "react";
import ClientHome, { Airport, EnrichedFlight } from "@/components/ClientHome";
import TransitionWrapper from "@/components/TransitionWrapper";
import { searchFlights } from "./actions";
import { getAirports, getBeerPrices } from "@/lib/cache";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; from?: string; to?: string }>;
}) {
  const { origin = null, from = null, to = null } = await searchParams;
  console.log("🏠 Home SSR:", { origin, from, to });

  // Load static data using cache
  const [airports, beerPrices] = await Promise.all([
    getAirports(),
    getBeerPrices(),
  ]);

  let initialFlights: EnrichedFlight[] = [];

  if (origin && from && to) {
    initialFlights = await searchFlights(origin, from, to, airports, beerPrices);
  }

  return (
    <TransitionWrapper>
      <Suspense fallback={<div>Loading…</div>}>
        <ClientHome
          airports={airports}
          beerPrices={beerPrices}
          initialFlights={initialFlights}
          initialOrigin={origin}
          initialDates={origin && from && to ? { from, to } : null}
        />
      </Suspense>
    </TransitionWrapper>
  );
}
