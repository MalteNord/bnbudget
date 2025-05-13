// app/api/hotels/route.ts
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getAmadeusAccessToken } from "@/lib/amadeus";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cityCode     = searchParams.get("cityCode");
  const checkInDate  = searchParams.get("from");
  const checkOutDate = searchParams.get("to");

  console.log("🏨 /api/hotels called with", { cityCode, checkInDate, checkOutDate });

  if (!cityCode || !checkInDate || !checkOutDate) {
    return NextResponse.json(
      { error: "Missing cityCode, from or to" },
      { status: 400 }
    );
  }

  try {
    const token = await getAmadeusAccessToken();

    // 1) List hotels in the city
    const listUrl = new URL(
      "https://api.amadeus.com/v1/reference-data/locations/hotels/by-city"
    );
    listUrl.searchParams.set("cityCode", cityCode);

    console.log("🏨 Amadeus hotel-list URL:", listUrl.toString());
    const listRes  = await fetch(listUrl.toString(), {
      headers: { Authorization: `Bearer ${token}` }
    });
    const listText = await listRes.text();
    if (!listRes.ok) {
      console.error("🏨 Hotel list error:", listText);
      return NextResponse.json({ error: listText }, { status: listRes.status });
    }
    const listData = JSON.parse(listText);
    const firstHotel = Array.isArray(listData.data) ? listData.data[0] : null;
    const hotelId = firstHotel?.hotelId || firstHotel?.hotelIds?.[0];
    if (!hotelId) {
      console.warn("🏨 No hotels found for city", cityCode);
      return NextResponse.json({ price: null });
    }

    // 2) Fetch offers for that hotel (Hotel Search V3)
    const offersUrl = new URL("https://api.amadeus.com/v3/shopping/hotel-offers");
    offersUrl.searchParams.set("hotelIds", hotelId);
    offersUrl.searchParams.set("checkInDate", checkInDate);
    offersUrl.searchParams.set("checkOutDate", checkOutDate);
    offersUrl.searchParams.set("adults", "1");
    offersUrl.searchParams.set("bestRateOnly", "true");
    offersUrl.searchParams.set("sort", "PRICE");

    console.log("🏨 Amadeus hotel-offers URL:", offersUrl.toString());
    const offersRes  = await fetch(offersUrl.toString(), {
      headers: { Authorization: `Bearer ${token}` }
    });
    const offersText = await offersRes.text();
    if (!offersRes.ok) {
      console.error("🏨 Hotel offers error:", offersText);
      return NextResponse.json({ error: offersText }, { status: offersRes.status });
    }
    const offersData = JSON.parse(offersText);
    const cheapest = offersData.data?.[0]?.offers?.[0]?.price?.total;

    return NextResponse.json({
      price: cheapest ? parseFloat(cheapest) : null
    });
  } catch (e) {
    console.error("🏨 Unexpected hotel-server error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
