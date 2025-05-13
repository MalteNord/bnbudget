// app/api/flights/route.ts
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getAmadeusAccessToken } from "@/lib/amadeus";

// …rest of your GET handler…


export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get("origin");
  const from   = searchParams.get("from");
  const to     = searchParams.get("to");

  if (!origin || !from || !to) {
    return NextResponse.json({ error: "Missing origin, from or to" }, { status: 400 });
  }

  // compute trip duration in days
  const diffMs = new Date(to).getTime() - new Date(from).getTime();
  const duration = Math.max(1, Math.round(diffMs / 86_400_000)).toString();

  try {
    const token = await getAmadeusAccessToken();

    const url = new URL("https://api.amadeus.com/v1/shopping/flight-destinations");
    url.searchParams.set("origin", origin);
    url.searchParams.set("departureDate", from);
    url.searchParams.set("duration", duration);
    url.searchParams.set("oneWay", "false");
    url.searchParams.set("currency", "USD");
    url.searchParams.set("max", "50");

    const apiRes = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!apiRes.ok) {
      const text = await apiRes.text();
      // forward Amadeus’s own 4xx/5xx body so you can inspect the error
      return NextResponse.json({ error: text }, { status: apiRes.status });
    }

    const payload = await apiRes.json();
    const flights = payload.data.map((d: any) => ({
      destination: d.destination,
      price: { total: d.price.total },
    }));

    return NextResponse.json({ flights });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
