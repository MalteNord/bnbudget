"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { motion } from "framer-motion"
import { Plane, Calendar, MapPin, Search } from "lucide-react"
import { useTheme } from "@/components/theme/ThemeContext"
import AirportInput from "./AirportInput"
import DatePicker from "./DatePicker"
import { Card, CardContent } from "@/components/ui/card"

const Map = dynamic(() => import("@/components/Map"), { ssr: false })

type Airport = {
  iata: string
  name: string
  city: string
  country: string
  lat: number
  lon: number
}
type FlightOffer = { destination: string; price: { total: string } };
type Flight = {
  destination: string
  price: {
    total: string
  }
}

type EnrichedFlight = {
  destination: string
  price: string
  coords: [number, number]
  beerPrice?: number
  totalPrice?: number
  city?: string
  country?: string
}

export default function ClientHome({
  airports,
  beerPrices,
}: {
  airports: Airport[]
  beerPrices: Record<string, number>
}) {
  const [origin, setOrigin] = useState<string | null>(null)
  const [dates, setDates] = useState<{ from: string; to: string } | null>(null)
  const [enrichedFlights, setEnrichedFlights] = useState<EnrichedFlight[]>([])
  const [airportError, setAirportError] = useState(false)
  const [clearAirportInput, setClearAirportInput] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [flights, setFlights] = useState<FlightOffer[]>([]);

  const { theme } = useTheme()
  const isDark = theme === "dark"

  // whenever user picks origin + dates, call your API route
  useEffect(() => {
    if (!origin || !dates) return;

    const { from, to } = dates;
    fetch(`/api/flights?origin=${origin}&from=${from}&to=${to}`)
      .then(async (res) => {
        // if Amadeus returned an error status, log and bail
        if (!res.ok) {
          const text = await res.text();
          console.error("Flights API error:", res.status, text);
          setFlights([]);                // clear out any old data
          return;
        }
        // if there's nothing in the body, bail
        const bodyText = await res.text();
        if (!bodyText) {
          console.warn("Flights API returned an empty body");
          setFlights([]);
          return;
        }
        // parse JSON, catch parse errors
        try {
          const data = JSON.parse(bodyText);
          setFlights(Array.isArray(data.flights) ? data.flights : []);
        } catch (err) {
          console.error("Could not parse flights JSON:", err, bodyText);
          setFlights([]);
        }
      })
      .catch((err) => {
        console.error("Network error fetching flights:", err);
        setFlights([]);
      });
  }, [origin, dates]);

  // once raw flights arrive, run your existing enrichFlights logic
  useEffect(() => {
    if (flights.length === 0) return;
    const enriched = flights
      .map((f) => {
        const match = airports.find((a) => a.iata === f.destination);
        if (!match) return null;
        const coords: [number, number] = [match.lat, match.lon];
        const normalizedCity = match.city
          .toLowerCase()
          .replace(/[^a-z]/gi, "")
          .trim();
        const beerPrice = beerPrices[normalizedCity];
        const flightPrice = parseFloat(f.price.total);
        const hotelPrice = 90; // leave for now or swap in real hotel API
        const totalPrice = flightPrice + hotelPrice + (beerPrice ?? 0);
        return {
          destination: f.destination,
          price: f.price.total,
          coords,
          beerPrice,
          totalPrice,
          city: match.city,
          country: match.country,
        };
      })
      .filter(Boolean) as EnrichedFlight[];

    setEnrichedFlights(enriched);
  }, [flights, airports, beerPrices]);



  const handleApply = (range: { from: string | null; to: string | null }) => {
    // Trigger airport validation if no origin is selected
    if (!origin) {
      setAirportError(true)
      return
    }

    // Basic date validation
    if (!range.from || !range.to) {
      setDates(null)
      setEnrichedFlights([])
      setShowResults(false)
      return
    }

    // Clear error if validation passed
    setAirportError(false)
    setDates({ from: range.from, to: range.to })
  }


  return (
    <div className={`min-h-screen transition-colors`}>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${isDark ? "text-white" : "text-gray-800"}`}>
            Flight Explorer
          </h1>
          <p className={`text-lg ${isDark ? "text-gray-300" : "text-gray-600"}`}>
            Discover affordable flights from your location
          </p>
        </motion.div>

        <div className="relative flex flex-col lg:flex-row gap-6 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-full lg:w-[380px] flex-shrink-0"
          >
            <Card className={`${isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-100"} shadow-lg`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Plane className={`h-5 w-5 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                  <h2 className={`text-xl font-semibold ${isDark ? "text-white" : "text-gray-800"}`}>Search Flights</h2>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4" />
                        Departure Airport
                      </div>
                    </label>
                    <AirportInput
                      airports={airports}
                      onAirportSelect={(iata) => {
                        setOrigin(iata || null)
                        setAirportError(false)
                        setClearAirportInput(false)
                      }}
                      hasError={airportError}
                      clearInput={clearAirportInput}
                    />
                  </div>

                  <div className={`h-px w-full ${isDark ? "bg-zinc-700" : "bg-gray-200"}`}></div>

                  <div className="space-y-2">
                    <label className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4" />
                        Travel Dates
                      </div>
                    </label>
                    <DatePicker
                      onDateRangeApply={handleApply}
                      onClearAirport={() => {
                        setClearAirportInput(true)
                        setShowResults(false)
                        setEnrichedFlights([])
                      }}
                    />
                  </div>


                </div>
              </CardContent>
            </Card>

            {showResults && enrichedFlights.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`mt-4 p-4 rounded-lg ${isDark ? "bg-zinc-800 text-white" : "bg-gray-100 text-gray-800"} shadow-xl`}
              >
                <p className="font-medium">Found {enrichedFlights.length} destinations</p>
                <p className="text-sm mt-1 opacity-80">Explore the map to see prices and details</p>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="relative z-0 flex-grow h-[70vh] lg:h-[80vh] rounded-lg overflow-hidden shadow-lg border"
          >
            <Map flightData={enrichedFlights} />
          </motion.div>
        </div>
      </div>
    </div>
  )
}
