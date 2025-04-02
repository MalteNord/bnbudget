import { NextRequest, NextResponse } from "next/server";

// Get cached hotel data from Hotellook API (for testing purposes)
export async function GET(req: NextRequest) {
  const city = req.nextUrl.searchParams.get("city");
  const start = req.nextUrl.searchParams.get("start");
  const end = req.nextUrl.searchParams.get("end");

  if (!city || !start || !end) {
    console.error("Invalid query parameters:", { city, start, end });
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  try {
    // URL to fetch cached hotel data from Hotellook API
    const url = `https://api.travelpayouts.com/v2/hotels?city=${city}&check_in=${start}&check_out=${end}&token=${process.env.AVIASALES_API_KEY}`;

    const res = await fetch(url);

    if (!res.ok) {
      const error = await res.text();
      console.error("Hotel data fetch error:", error);
      return NextResponse.json({ error: "Failed to fetch hotels" }, { status: 500 });
    }

    const data = await res.json();
    return NextResponse.json({ data: data });
  } catch (err: any) {
    console.error("Hotel route error:", err.message);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
