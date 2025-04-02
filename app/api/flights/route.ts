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
    // Aviasales API flight search for round trips
    const url = `https://api.travelpayouts.com/v2/prices_for_dates?origin=${origin}&start=${start}&end=${end}&duration=${duration}&token=${process.env.AVIASALES_API_KEY}`;

    console.log("Requesting Aviasales Flight API with URL:", url);

    const res = await fetch(url);

    if (!res.ok) {
      const error = await res.text();
      console.error("Aviasales flight fetch error:", error);
      return NextResponse.json({ error: "Failed to fetch flights" }, { status: 500 });
    }

    const data = await res.json();
    return NextResponse.json({ data: data });
  } catch (err: any) {
    console.error("Aviasales flight route error:", err.message);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
