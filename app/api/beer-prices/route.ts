import { NextRequest, NextResponse } from "next/server";
import beerData from "@/public/beer_prices_full.json";

type BeerPriceEntry = {
  city: string;
  country: string;
  beerPriceUSD: number;
};

export async function GET(req: NextRequest) {
  const city = req.nextUrl.searchParams.get("city");

  if (!city || city.trim().length < 2) {
    return NextResponse.json({ error: "Missing or invalid city parameter." }, { status: 400 });
  }

  const match = (beerData as BeerPriceEntry[]).find(
    (entry) => entry.city.toLowerCase() === city.toLowerCase()
  );

  if (!match) {
    return NextResponse.json({ error: "City not found in beer price data." }, { status: 404 });
  }

  return NextResponse.json({
    city: match.city,
    country: match.country,
    beerPriceUSD: match.beerPriceUSD,
  });
}
