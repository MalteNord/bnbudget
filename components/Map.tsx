"use client"

import { useEffect, useState, useRef } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { useTheme } from "@/components/ThemeContext"
import { Plane, Beer, Hotel } from "lucide-react"

type Airport = {
  iata: string
  city: string
  country: string
  lat: number
  lon: number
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

// Custom marker component
function PriceMarker({ flight }: { flight: EnrichedFlight }) {
  const { theme } = useTheme()
  const isDark = theme === "dark"
  const map = useMap()
  const markerRef = useRef<L.Marker>(null)

  useEffect(() => {
    const marker = markerRef.current
    if (!marker) return

    // Rebind the flyTo logic on click
    marker.on("click", () => {
      map.flyTo(flight.coords, 5, {
        animate: true,
        duration: 1,
      })
    })

    // If popup is open and theme changes, force re-render it
    const popup = marker.getPopup()
    if (popup && marker.isPopupOpen()) {
      popup.remove()        // remove current popup
      popup.addTo(map)      // re-add it with updated class
      marker.openPopup()    // open again
    }
  }, [theme, flight.coords, map])


  const createPriceIcon = () =>
    L.divIcon({
      html: `
        <div style="
          background-color: ${isDark ? "rgba(30, 41, 59, 0.85)" : "rgba(255, 255, 255, 0.9)"};
          color: ${isDark ? "white" : "black"};
          border: 2px solid ${flight.totalPrice && flight.totalPrice < 300 ? "#10b981" : flight.totalPrice && flight.totalPrice < 500 ? "#f59e0b" : "#ef4444"};
          border-radius: 8px;
          padding: 4px 8px;
          font-weight: bold;
          font-size: 12px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 60px;
        ">$${flight.totalPrice?.toFixed(0) || flight.price}</div>
      `,
      className: "",
      iconSize: [60, 28],
      iconAnchor: [30, 14],
    })

  return (
    <Marker position={flight.coords} icon={createPriceIcon()} ref={markerRef}>
      <Popup className={isDark ? "dark-popup" : "light-popup"}>
        <div className={`p-2 rounded text-sm ${isDark ? "bg-slate-800 text-white" : "bg-white text-gray-800"}`}>
          <div className="font-bold text-base mb-1 flex items-center">
            <span className="mr-1.5 text-blue-500">
              <Plane className="h-4 w-4 inline" />
            </span>
            {flight.city || flight.destination}
            <span className="ml-1 text-xs font-normal opacity-70">{flight.country}</span>
          </div>

          <div className="space-y-1.5 mt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Plane className="h-3.5 w-3.5 mr-1.5 opacity-70" />
                <span>Flight:</span>
              </div>
              <span className="font-medium">${flight.price} USD</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Hotel className="h-3.5 w-3.5 mr-1.5 opacity-70" />
                <span>Hotel:</span>
              </div>
              <span className="font-medium">$90 USD</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Beer className="h-3.5 w-3.5 mr-1.5 opacity-70" />
                <span>Beer:</span>
              </div>
              <span className="font-medium">{flight.beerPrice ? `$${flight.beerPrice} USD` : "N/A"}</span>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="font-medium">Total:</span>
              <span className="font-bold text-base">${flight.totalPrice?.toFixed(0)} USD</span>
            </div>
          </div>

          <div className="mt-2 text-xs">
            <a
              href="https://www.travelpayouts.com/"
              target="_blank"
              rel="noopener noreferrer"
              className={`text-blue-500 hover:underline ${isDark ? "text-blue-400" : "text-blue-600"}`}
            >
              Book now →
            </a>
          </div>
        </div>
      </Popup>
    </Marker>
  )
}

// Map component that updates when flights change
function MapContent({ flights }: { flights: EnrichedFlight[] }) {
  const map = useMap()

  useEffect(() => {
    if (flights.length > 0) {
      // Calculate bounds from all flight destinations
      const bounds = L.latLngBounds(flights.map((f) => f.coords))
      map.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [flights, map])

  return null
}

export default function Map({ flightData }: { flightData: any[] }) {
  const [airports, setAirports] = useState<Airport[]>([])
  const [flightsWithExtras, setFlightsWithExtras] = useState<EnrichedFlight[]>([])
  const { theme } = useTheme()
  const isDark = theme === "dark"
  const mapRef = useRef<L.Map>(null)

  // Add dark mode styles for Leaflet popups
  useEffect(() => {
    if (typeof document !== "undefined") {
      const style = document.createElement("style")
      style.textContent = `
        .dark-popup .leaflet-popup-content-wrapper {
          background-color: #1e293b;
          color: white;
        }
        .dark-popup .leaflet-popup-tip {
          background-color: #1e293b;
        }
      `
      document.head.appendChild(style)

      return () => {
        document.head.removeChild(style)
      }
    }
  }, [])

  useEffect(() => {
    const fetchAirports = async () => {
      const res = await fetch("/airports.json")
      const data = await res.json()
      setAirports(data)
    }
    fetchAirports()
  }, [])

  const getCoordsFromIATA = (iata: string): [number, number] | null => {
    const match = airports.find((a) => a.iata === iata)
    return match ? [match.lat, match.lon] : null
  }

  useEffect(() => {
    const enrichFlights = async () => {
      if (!airports.length) return

      if (!flightData.length) {
        setFlightsWithExtras([])
        return
      }

      const enriched = await Promise.all(
        flightData.map(async (flight) => {
          const coords = getCoordsFromIATA(flight.destination)
          if (!coords) return null

          const match = airports.find((a) => a.iata === flight.destination)
          const cityName = match?.city
          let beerPrice: number | undefined

          if (cityName) {
            try {
              const res = await fetch(`/api/beer-prices?city=${encodeURIComponent(cityName)}`)
              const data = await res.json()
              beerPrice = data.beerPriceUSD
            } catch {
              console.warn(`No beer price found for ${cityName}`)
            }
          }

          const flightPrice = Number.parseFloat(flight.price?.total ?? "0")
          const hotelPrice = 90
          const totalPrice = flightPrice + hotelPrice + (beerPrice ?? 0)

          return {
            destination: flight.destination,
            price: flight.price?.total ?? "N/A",
            coords,
            beerPrice,
            totalPrice,
            city: match?.city,
            country: match?.country,
          }
        }),
      )

      setFlightsWithExtras(enriched.filter(Boolean) as EnrichedFlight[])
    }

    enrichFlights()
  }, [airports, flightData])

  const tileLayerUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={[20, 0]}
        zoom={2.5}
        scrollWheelZoom={true}
        className="w-full h-full"
        minZoom={2}
        maxZoom={10}
        maxBounds={[
          [-85, -180],
          [85, 180],
        ]}
        maxBoundsViscosity={1.0}
        ref={mapRef}
      >
        <TileLayer
          url={tileLayerUrl}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {flightsWithExtras.map((flight, index) => (
          <PriceMarker key={index} flight={flight} />
        ))}

        <MapContent flights={flightsWithExtras} />
      </MapContainer>

      {flightData.length === 0 && (
        <div
          className={`absolute inset-0 flex items-center justify-center ${isDark ? "bg-zinc-900/50" : "bg-gray-100/50"}`}
        >
          <div
            className={`text-center p-6 rounded-lg ${isDark ? "bg-zinc-800 text-white" : "bg-white text-gray-800"} shadow-lg`}
          >
            <Plane className={`h-12 w-12 mx-auto mb-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
            <h3 className="text-xl font-bold mb-2">No Flights Selected</h3>
            <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
              Select an airport and dates to see available flights
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
