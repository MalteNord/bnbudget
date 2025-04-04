import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.searchParams.get("origin");
  const start = req.nextUrl.searchParams.get("start");
  const end = req.nextUrl.searchParams.get("end");

  if (!origin || !start || !end) {
    return NextResponse.json({ error: "Missing query params" }, { status: 400 });
  }

  try {
    const filePath = path.join(process.cwd(), "public", "flights.json");
    const file = await fs.readFile(filePath, "utf-8");
    const allFlights = JSON.parse(file);

    const filtered = allFlights.filter(
      (flight: any) =>
        flight.origin === origin &&
        flight.dates?.start === start &&
        flight.dates?.end === end
    );

    return NextResponse.json({ data: filtered });
  } catch (err) {
    console.error("Mock flight fetch failed:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
