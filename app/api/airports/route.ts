import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const keyword = req.nextUrl.searchParams.get("keyword");

  if (!keyword || keyword.length < 2) {
    console.log("Airport endpoint: Missing or too short keyword", { keyword });
    return NextResponse.json({ data: [] });
  }

  try {
    // Fetch airport data from Aviasales API
    const url = `https://api.travelpayouts.com/v2/airports?keyword=${keyword}&token=${process.env.AVIASALES_API_KEY}`;

    console.log("🔍 Aviasales Airport Request URL:", url);

    const res = await fetch(url);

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
    console.log("✅ Airport fetch success:", data?.length ?? 0, "results");

    return NextResponse.json({ data: data });
  } catch (err: any) {
    console.error("🚨 Airport route error:", err.message);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
