export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getAmadeusAccessToken } from "@/lib/amadeus";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = searchParams.get("origin");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  console.log("Received query:", { origin, from, to });

  if (!origin || !from || !to) {
    return NextResponse.json({ error: "Missing origin, from or to" }, { status: 400 });
  }

  const diffMs = new Date(to).getTime() - new Date(from).getTime();
  const durationDays = Math.round(diffMs / 86_400_000);
  if (isNaN(durationDays) || durationDays < 1) {
    return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
  }

  const duration = durationDays.toString();

  try {
    const token = await getAmadeusAccessToken();

    const url = new URL("https://api.amadeus.com/v1/shopping/flight-destinations");
    url.searchParams.set("origin", origin);
    url.searchParams.set("departureDate", from);
    url.searchParams.set("duration", duration);

    console.log("Final API URL:", url.toString());

    const apiRes = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });

    const resText = await apiRes.text();

    if (!apiRes.ok) {
      console.error("Amadeus error:", resText);

      if (resText.includes("ORIGIN AND DESTINATION NOT SUPPORTED")) {
        return NextResponse.json(
          { error: "The selected airport is not supported for flight discovery." },
          { status: 400 }
        );
      }

      return NextResponse.json({ error: resText }, { status: apiRes.status });
    }

    let payload: any;
    try {
      payload = JSON.parse(resText);
    } catch (err) {
      console.error("Failed to parse JSON:", err, resText);
      return NextResponse.json({ error: "Invalid response format" }, { status: 500 });
    }

    if (!Array.isArray(payload.data)) {
      console.warn("Unexpected response format:", payload);
      return NextResponse.json({ flights: [] });
    }

    const flights = payload.data.map((d: any) => ({
      destination: d.destination,
      price: { total: d.price.total },
    }));

    return NextResponse.json({ flights });
  } catch (e) {
    console.error("Unexpected server error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
