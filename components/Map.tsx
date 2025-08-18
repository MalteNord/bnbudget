"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "@/components/theme/ThemeContext";
import { Plane, Beer, Hotel, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import LoadingOverlay from "./LoadingOverlay";

type EnrichedFlight = {
  destination: string;
  price: string;
  coords: [number, number];
  beerPrice?: number;
  hotelPrice?: number;
  totalPrice?: number;
  city?: string;
  country?: string;
};

function PriceMarker({ flight }: { flight: EnrichedFlight }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const map = useMap();
  const markerRef = useRef<L.Marker>(null);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;

    marker.on("click", () => {
      map.flyTo(flight.coords, 5, {
        animate: true,
        duration: 1,
      });
    });

    const popup = marker.getPopup();
    if (popup && marker.isPopupOpen()) {
      popup.remove();
      popup.addTo(map);
      marker.openPopup();
    }
  }, [theme, flight.coords, map]);

  const createPriceIcon = () =>
    L.divIcon({
      html: `
        <div style="
          background-color: ${isDark ? "rgba(30, 41, 59, 0.85)" : "rgba(255, 255, 255, 0.9)"};
          color: ${isDark ? "white" : "black"};
          border: 2px solid ${flight.totalPrice && flight.totalPrice < 500 ? "#10b981" : flight.totalPrice && flight.totalPrice < 700 ? "#f59e0b" : "#ef4444"};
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
    });

  const getDestinationSlug = () => {
    if (!flight.city) return "";
    return flight.city.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <Marker position={flight.coords} icon={createPriceIcon()} ref={markerRef}>
      <Popup key={theme} className={isDark ? "dark-popup" : "light-popup"}>
        <div className={`p-2 rounded text-sm ${isDark ? "bg-slate-800 text-white" : "bg-gray-100 text-gray-800"}`}>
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
              <span className="font-medium">${flight.hotelPrice?.toFixed(0) || "N/A"} USD</span>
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

          <div className="mt-2">
            {getDestinationSlug() && (
              <Link href={`/details/${getDestinationSlug()}`}>
                <Button
                  size="nopadding"
                  className="text-xs py-1 h-7 inline-flex items-center gap-1 group cursor-pointer"
                >
                  View Details
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

function MapContent({ flights }: { flights: EnrichedFlight[] }) {
  const map = useMap();

  useEffect(() => {
    if (flights.length > 0) {
      const bounds = L.latLngBounds(flights.map((f) => f.coords));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [flights, map]);

  return null;
}

export default function Map({
  flightData,
  loading = false,
  hasSearched = false,
}: {
  flightData: EnrichedFlight[];
  loading?: boolean;
  hasSearched?: boolean;
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const mapRef = useRef<L.Map>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const style = document.createElement("style");
      style.textContent = `
        .dark-popup .leaflet-popup-content-wrapper {
          background-color: #1e293b;
          color: gray-100;
        }
        .dark-popup .leaflet-popup-tip {
          background-color: #1e293b;
        }
      `;
      document.head.appendChild(style);

      return () => {
        document.head.removeChild(style);
      };
    }
  }, []);

  const tileLayerUrl = isDark
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";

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
        <TileLayer url={tileLayerUrl} />

        {flightData.map((flight, index) => (
          <PriceMarker key={index} flight={flight} />
        ))}

        <MapContent flights={flightData} />
      </MapContainer>
      {loading && <LoadingOverlay />}


      {flightData.length === 0 && (
        <div
          className={`absolute inset-0 flex items-center justify-center ${isDark ? "bg-zinc-900/50" : "bg-gray-100/50"}`}
        >
          <div
            className={`text-center p-6 rounded-lg ${isDark ? "bg-zinc-800 text-white" : "bg-white text-gray-800"} shadow-lg max-w-md mx-4`}
          >
            <Plane className={`h-12 w-12 mx-auto mb-4 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
            {hasSearched ? (
              <>
                <h3 className="text-xl font-bold mb-2">No Flights Found</h3>
                <p className={`${isDark ? "text-gray-300" : "text-gray-600"} mb-3`}>
                  No flights found from this airport for your selected dates.
                </p>
                <p className={`text-sm ${isDark ? "text-blue-400" : "text-blue-600"} font-medium`}>
                  💡 Try searching from Madrid (MAD) instead - it's a popular hub with many destinations!
                </p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold mb-2">No Flights Selected</h3>
                <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
                  Select an airport and dates to see available flights
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}