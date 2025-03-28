import { getAmadeusAccessToken } from "@/lib/amadeus";
import { NextRequest, NextResponse } from "next/server";

function calculateDuration(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffTime = endDate.getTime() - startDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 1); // Ensure minimum 1-day duration
}

export async function GET(req: NextRequest) {
  let origin = req.nextUrl.searchParams.get("origin")?.split(" ")[0];
  const start = req.nextUrl.searchParams.get("start");
  const end = req.nextUrl.searchParams.get("end");

  const isValidDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);

  if (!origin || !start || !end || origin.length !== 3 || !isValidDate(start) || !isValidDate(end)) {
    console.error("Invalid query parameters:", { origin, start, end });
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const duration = calculateDuration(start, end);

  try {
    const token = await getAmadeusAccessToken();

    const url = `https://test.api.amadeus.com/v1/shopping/flight-destinations?origin=${origin}&departureDate=${start}&duration=${duration}`;
    console.log("Requesting Amadeus API with URL:", url);
    console.log("Using token:", token);

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const error = await res.text();
      console.error("Amadeus flight fetch error:", error);
      return NextResponse.json({ error: "Failed to fetch flights" }, { status: 500 });
    }

    const data = await res.json();
    return NextResponse.json({ data: data.data });
  } catch (err: any) {
    console.error("Amadeus route error:", err.message);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
