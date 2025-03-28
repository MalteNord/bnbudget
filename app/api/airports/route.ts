import { getAmadeusAccessToken } from "@/lib/amadeus";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const keyword = req.nextUrl.searchParams.get("keyword");
  if (!keyword || keyword.length < 2) return NextResponse.json({ data: [] });

  const token = await getAmadeusAccessToken();
  const res = await fetch(`https://test.api.amadeus.com/v1/reference-data/locations?subType=AIRPORT&keyword=${keyword}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  return NextResponse.json({ data: data.data });
}
