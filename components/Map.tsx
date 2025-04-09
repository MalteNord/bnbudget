"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Airport = {
  iata: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
};

type EnrichedFlight = {
  destination: string;
  price: string;
  coords: [number, number];
  beerPrice?: number;
  totalPrice?: number;
};

export default function Map({ flightData }: { flightData: any[] }) {
  const [airports, setAirports] = useState<Airport[]>([]);
  const [flightsWithExtras, setFlightsWithExtras] = useState<EnrichedFlight[]>([]);

  useEffect(() => {
    const fetchAirports = async () => {
      const res = await fetch("/airports.json");
      const data = await res.json();
      setAirports(data);
    };
    fetchAirports();
  }, []);

  const getCoordsFromIATA = (iata: string): [number, number] | null => {
    const match = airports.find((a) => a.iata === iata);
    return match ? [match.lat, match.lon] : null;
  };

  const createPriceIcon = (price: string) =>
    L.divIcon({
      html: `<div style="
        color: white;
        border-radius: 60%;
        width: 80px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 14px;
        box-shadow: 0 0 5px rgba(0,0,0,0.2);
      ">${price}</div>`,
      className: "",
      iconSize: [50, 50],
      iconAnchor: [25, 25],
    });

  useEffect(() => {
    const enrichFlights = async () => {
      if (!airports.length) return;

      // 🔧 If no flights, clear the map
      if (!flightData.length) {
        setFlightsWithExtras([]);
        return;
      }

      const enriched = await Promise.all(
        flightData.map(async (flight) => {
          const coords = getCoordsFromIATA(flight.destination);
          if (!coords) return null;

          const match = airports.find((a) => a.iata === flight.destination);
          const cityName = match?.city;
          let beerPrice: number | undefined;

          if (cityName) {
            try {
              const res = await fetch(`/api/beer-prices?city=${encodeURIComponent(cityName)}`);
              const data = await res.json();
              beerPrice = data.beerPriceUSD;
            } catch {
              console.warn(`No beer price found for ${cityName}`);
            }
          }

          const flightPrice = parseFloat(flight.price?.total ?? "0");
          const hotelPrice = 90;
          const totalPrice = flightPrice + hotelPrice + (beerPrice ?? 0);

          return {
            destination: flight.destination,
            price: flight.price?.total ?? "N/A",
            coords,
            beerPrice,
            totalPrice,
          };
        })
      );

      setFlightsWithExtras(enriched.filter(Boolean) as EnrichedFlight[]);
    };

    enrichFlights();
  }, [airports, flightData]);


  return (
    <div className="w-full h-full">
      <MapContainer
        center={[20, 0]}
        zoom={2.5}
        scrollWheelZoom={true}
        className="w-full h-full"
        minZoom={2.5}
        maxZoom={5}
        maxBounds={[
          [-85, -180],
          [85, 180],
        ]}
        maxBoundsViscosity={1.0}
      >
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />

        {flightsWithExtras.map((flight, index) => {
          const { coords, price, destination, beerPrice, totalPrice } = flight;


          return (
            <Marker
              key={index}
              position={coords}
              icon={createPriceIcon(`$${totalPrice?.toFixed(0)}`)}
            >

              <Popup>
                <div>
                  <strong>{destination}</strong><br />
                  ✈️ Flight: {price} USD <a className="font-semibold hover:underline" href="https://www.travelpayouts.com/" target="_blank">Flights</a><br />
                  🏨 Hotel: 90 USD <a className="font-semibold hover:underline" href="https://www.travelpayouts.com/" target="_blank">Hotels</a><br />
                  🍺 Beer: {beerPrice ? `${beerPrice} USD` : "N/A"}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
