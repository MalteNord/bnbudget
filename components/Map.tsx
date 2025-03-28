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

export default function Map({ flightData }: { flightData: any[] }) {
  const [airports, setAirports] = useState<Airport[]>([]);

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
        background-color: black;
        color: white;
        border-radius: 60%;
        width: 80px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 14px;
        border: 2px solid white;
        box-shadow: 0 0 5px rgba(0,0,0,0.2);
      ">${price}</div>`,
      className: "",
      iconSize: [50, 50],
      iconAnchor: [25, 25],
    });

  return (
    <div className="max-w-5xl mx-auto mt-6 rounded-xl overflow-hidden shadow-md border border-gray-200">
      <div className="w-full h-[500px]">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          scrollWheelZoom={true}
          style={{ height: "500px", width: "900px" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
          />
          {flightData.map((flight, index) => {
            const coords = getCoordsFromIATA(flight.destination);
            const price = flight.price?.total ?? "N/A";

            if (!coords) return null;

            return (
              <Marker
                key={index}
                position={coords}
                icon={createPriceIcon(`${price}$`)}
              >
                <Popup>
                  {flight.destination} — {price} USD
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
