import { getAmadeusAccessToken } from "@/lib/amadeus";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const keyword = req.nextUrl.searchParams.get("keyword");
  if (!keyword || keyword.length < 2) {
    console.log("Airport endpoint: Missing or too short keyword", { keyword });
    return NextResponse.json({ data: [] });
  }

  try {
    const token = await getAmadeusAccessToken();
    const url = `https://api.amadeus.com/v1/reference-data/locations?keyword=${keyword}&subType=AIRPORT`;

    console.log("🔍 Amadeus Request URL:", url);
    console.log("🔑 Access Token (short):", token.slice(0, 10) + "...");

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("❌ Airport fetch error:", {
        status: res.status,
        statusText: res.statusText,
        body: errorText,
      });
      return NextResponse.json({ error: "Failed to fetch airports" }, { status: res.status });
    }

    const data = await res.json();
    console.log("✅ Airport fetch success:", data.data?.length ?? 0, "results");

    return NextResponse.json({ data: data.data });
  } catch (err: any) {
    console.error("🚨 Airport route error:", err.message);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
