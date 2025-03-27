import { NextResponse } from "next/server";
import { getAmadeusAccessToken } from "@/lib/amadeusAuth";

export async function GET() {
  try {
    const token = await getAmadeusAccessToken();

    // Example API call (e.g., inspiration search)
    const flightRes = await fetch("https://test.api.amadeus.com/v1/shopping/flight-destinations?origin=STO", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await flightRes.json();
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 }); 
  }
}
