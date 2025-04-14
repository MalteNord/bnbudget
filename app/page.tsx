import fs from "fs/promises"
import path from "path"
import { Suspense } from "react"
import ClientHome from "@/components/ClientHome"
import TransitionWrapper from "@/components/TransitionWrapper"

export default async function Home() {
  const airportsPath = path.join(process.cwd(), "data", "airports.json")
  const flightsPath = path.join(process.cwd(), "data", "flights.json")
  const beerPricesPath = path.join(process.cwd(), "data", "beer_prices_full.json")

  const [airportsData, flightsData, beerPricesData] = await Promise.all([
    fs.readFile(airportsPath, "utf-8"),
    fs.readFile(flightsPath, "utf-8"),
    fs.readFile(beerPricesPath, "utf-8"),
  ])

  const airports = JSON.parse(airportsData)
  const flights = JSON.parse(flightsData)
  const beerPricesArray = JSON.parse(beerPricesData)

  const beerPrices: Record<string, number> = {}
  for (const entry of beerPricesArray) {
    const normalizedCity = entry.city.toLowerCase().replace(/[^a-z\s]/gi, "").trim()
    beerPrices[normalizedCity] = entry.beerPriceUSD
  }

  return (
    <TransitionWrapper>
      <Suspense fallback={<div>Loading...</div>}>
        <ClientHome airports={airports} flights={flights} beerPrices={beerPrices} />
      </Suspense>
    </TransitionWrapper>
  )
}
