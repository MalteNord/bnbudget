"use server";

import { getAmadeusAccessToken } from "@/lib/amadeus";
import { getAirports, getBeerPrices } from "@/lib/cache";
import { Airport, EnrichedFlight } from "@/components/ClientHome";

export async function searchFlights(
  origin: string,
  from: string,
  to: string,
  airports: Airport[],
  beerPrices: Record<string, number>
): Promise<EnrichedFlight[]> {
  try {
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
    
    if (!flightRes.ok || !Array.isArray(flightsBody.data)) {
      console.warn("⚠️ unexpected flightsBody.data:", flightsBody.data);
      return [];
    }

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
    const flights = raw.filter((x): x is EnrichedFlight => !!x);
    console.log("✅ flights built, count =", flights.length);
    return flights;
  } catch (error) {
    console.error("Error searching flights:", error);
    return [];
  }
}

// Server Action for real-time search (can be called from client components)
export async function searchFlightsAction(formData: FormData): Promise<EnrichedFlight[]> {
  const origin = formData.get("origin") as string;
  const from = formData.get("from") as string;
  const to = formData.get("to") as string;
  
  if (!origin || !from || !to) {
    return [];
  }

  // Use cached data
  const [airports, beerPrices] = await Promise.all([
    getAirports(),
    getBeerPrices(),
  ]);

  return searchFlights(origin, from, to, airports, beerPrices);
}
