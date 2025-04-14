"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { motion } from "framer-motion"
import { Plane, Calendar, MapPin, Search } from "lucide-react"
import { useTheme } from "@/components/theme/ThemeContext"
import AirportInput from "./AirportInput"
import DatePicker from "./DatePicker"
import { Button } from "@/components/ui/Button"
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
  flights,
  beerPrices,
}: {
  airports: Airport[]
  flights: Flight[]
  beerPrices: Record<string, number>
}) {
  const [origin, setOrigin] = useState<string | null>(null)
  const [dates, setDates] = useState<{ from: string; to: string } | null>(null)
  const [enrichedFlights, setEnrichedFlights] = useState<EnrichedFlight[]>([])
  const [airportError, setAirportError] = useState(false)
  const [clearAirportInput, setClearAirportInput] = useState(false)
  const [showResults, setShowResults] = useState(false)

  const { theme } = useTheme()
  const isDark = theme === "dark"

  const enrichFlights = () => {
    if (!origin || !dates) return []

    return flights.map((flight) => {
      const match = airports.find((a) => a.iata === flight.destination)
      const coords: [number, number] | null = match ? [match.lat, match.lon] : null

      if (!coords) return null

      const normalizedCity = match?.city?.toLowerCase().replace(/[^a-z]/gi, "").trim()
      const beerPrice = normalizedCity ? beerPrices[normalizedCity] : undefined


      const hotelPrice = 90
      const flightPrice = parseFloat(flight.price?.total ?? "0")
      const totalPrice = flightPrice + hotelPrice + (beerPrice ?? 0)

      return {
        destination: flight.destination,
        price: flight.price?.total ?? "N/A",
        coords,
        beerPrice,
        totalPrice,
        city: match?.city,
        country: match?.country,
      } as EnrichedFlight
    }).filter(Boolean) as EnrichedFlight[]
  }



  const handleApply = (range: { from: string | null; to: string | null }) => {
    if (!range.from || !range.to) {
      setDates(null)
      setEnrichedFlights([])
      setShowResults(false)
      return
    }

    setDates({ from: range.from, to: range.to })
  }

  useEffect(() => {
    if (!dates || !origin) return

    const timeout = setTimeout(() => {
      const enriched = enrichFlights()
      setEnrichedFlights(enriched)
      setShowResults(true)
      setAirportError(false)
    }, 100)

    return () => clearTimeout(timeout)
  }, [dates, origin])


  return (
    <div className={`min-h-screen transition-colors ${isDark ? "bg-zinc-900" : "bg-gray-50"}`}>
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
            <Card className={`${isDark ? "bg-zinc-800 border-zinc-700" : "bg-white"} shadow-lg`}>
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

                  <Button
                    className="w-full gap-2"
                    disabled={!origin || !dates}
                    onClick={() => dates && handleApply(dates)}
                  >
                    <Search className="h-4 w-4" />
                    Find Flights
                  </Button>
                </div>
              </CardContent>
            </Card>

            {showResults && enrichedFlights.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`mt-4 p-4 rounded-lg ${isDark ? "bg-zinc-800 text-white" : "bg-white text-gray-800"} shadow-md`}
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
