export const runtime = "nodejs";

import fs from "fs/promises";
import path from "path";
import { Suspense } from "react";
import ClientHome, { Airport, EnrichedFlight } from "@/components/ClientHome";
import TransitionWrapper from "@/components/TransitionWrapper";
import { getAmadeusAccessToken } from "@/lib/amadeus";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; from?: string; to?: string }>;
}) {
  const { origin = null, from = null, to = null } = await searchParams;
  console.log("🏠 Home SSR:", { origin, from, to });

  // Load static data
  const airportsPath = path.join(process.cwd(), "data", "airports.json");
  const beerPricesPath = path.join(process.cwd(), "data", "beer_prices_full.json");
  const [airportsData, beerPricesData] = await Promise.all([
    fs.readFile(airportsPath, "utf-8"),
    fs.readFile(beerPricesPath, "utf-8"),
  ]);
  const airports: Airport[] = JSON.parse(airportsData);
  const beerPricesArray: { city: string; beerPriceUSD: number }[] = JSON.parse(beerPricesData);
  const beerPrices: Record<string, number> = {};
  for (const { city, beerPriceUSD } of beerPricesArray) {
    const key = city.toLowerCase().replace(/[^a-z]/g, "").trim();
    beerPrices[key] = beerPriceUSD;
  }

  let initialFlights: EnrichedFlight[] = [];

  if (origin && from && to) {
    const token = await getAmadeusAccessToken();

    // Flight inspiration
    const days = Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000);
    const fu = new URL("https://api.amadeus.com/v1/shopping/flight-destinations");
    fu.searchParams.set("origin", origin);
    fu.searchParams.set("departureDate", from);
    fu.searchParams.set("duration", days.toString());

    console.log("✈️  Fetching flights:", fu.toString());
    const flightRes = await fetch(fu.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    const flightsBody = await flightRes.json();
    console.log("💾 raw flight response:", flightsBody);
    if (flightRes.ok && Array.isArray(flightsBody.data)) {
      const raw = await Promise.all(
        flightsBody.data.map(async (d: any) => {
          const dest = d.destination as string;
          const flightPrice = parseFloat(d.price.total);
          const ap = airports.find((a) => a.iata === dest);
          if (!ap) return null;

          const coords = [ap.lat, ap.lon] as [number, number];
          const beerKey = ap.city.toLowerCase().replace(/[^a-z]/g, "").trim();
          const beerPrice = beerPrices[beerKey] ?? 0;

          // hotel lookup
          let hotelPrice = 0;
          try {
            const lu = new URL("https://api.amadeus.com/v1/reference-data/locations/hotels/by-city");
            lu.searchParams.set("cityCode", dest);
            const lr = await fetch(lu.toString(), {
              headers: { Authorization: `Bearer ${token}` },
            });
            const ld = await lr.json();
            console.log("🏨 hotel-list:", dest, ld.data?.length);
            const first = Array.isArray(ld.data) ? ld.data[0] : null;
            const hotelId = first?.hotelId || first?.hotelIds?.[0];
            if (hotelId) {
              const ou = new URL("https://api.amadeus.com/v3/shopping/hotel-offers");
              ou.searchParams.set("hotelIds", hotelId);
              ou.searchParams.set("checkInDate", from);
              ou.searchParams.set("checkOutDate", to);
              ou.searchParams.set("adults", "1");
              ou.searchParams.set("bestRateOnly", "true");
              ou.searchParams.set("sort", "PRICE");
              console.log("🏩 hotel-offers:", hotelId);
              const orr = await fetch(ou.toString(), {
                headers: { Authorization: `Bearer ${token}` },
              });
              const od = await orr.json();
              if (orr.ok) {
                const cheapest = od.data?.[0]?.offers?.[0]?.price?.total;
                if (cheapest) hotelPrice = parseFloat(cheapest);
              } else {
                console.warn("🏩 offers error for", hotelId, od);
              }
            }
          } catch (err) {
            console.error("🏩 hotel error for", dest, err);
          }

          return {
            destination: dest,
            price: d.price.total,
            coords,
            beerPrice,
            hotelPrice,
            totalPrice: flightPrice + beerPrice + hotelPrice,
            city: ap.city,
            country: ap.country,
          } as EnrichedFlight;
        })
      );

      // filter out the nulls
      initialFlights = raw.filter((x): x is EnrichedFlight => !!x);
      console.log("✅ initialFlights built, count =", initialFlights.length);
    } else {
      console.warn("⚠️ unexpected flightsBody.data:", flightsBody.data);

    }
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
