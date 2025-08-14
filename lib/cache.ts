import fs from "fs/promises";
import path from "path";
import { Airport } from "@/components/ClientHome";

let airportsCache: Airport[] | null = null;
let beerPricesCache: Record<string, number> | null = null;

export async function getAirports(): Promise<Airport[]> {
  if (airportsCache) {
    return airportsCache;
  }

  const airportsPath = path.join(process.cwd(), "data", "airports.json");
  const airportsData = await fs.readFile(airportsPath, "utf-8");
  airportsCache = JSON.parse(airportsData) as Airport[];
  return airportsCache;
}

export async function getBeerPrices(): Promise<Record<string, number>> {
  if (beerPricesCache) {
    return beerPricesCache;
  }

  const beerPricesPath = path.join(process.cwd(), "data", "beer_prices_full.json");
  const beerPricesData = await fs.readFile(beerPricesPath, "utf-8");
  const beerPricesArray: { city: string; beerPriceUSD: number }[] = JSON.parse(beerPricesData);
  
  const beerPrices: Record<string, number> = {};
  for (const { city, beerPriceUSD } of beerPricesArray) {
    const key = city.toLowerCase().replace(/[^a-z]/g, "").trim();
    beerPrices[key] = beerPriceUSD;
  }
  
  beerPricesCache = beerPrices;
  return beerPricesCache;
}
