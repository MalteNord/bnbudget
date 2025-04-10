'use client';

import { useState } from "react";
import dynamic from "next/dynamic";
import AirportInput from "./AirportInput";
import DatePicker from "./DatePicker";
import { useTheme } from "@/components/ThemeContext";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function ClientHome() {
  const [origin, setOrigin] = useState<string | null>(null);
  const [dates, setDates] = useState<{ from: string; to: string } | null>(null);
  const [flightData, setFlightData] = useState<any[]>([]);
  const [airportError, setAirportError] = useState(false);
  const [clearAirportInput, setClearAirportInput] = useState(false);

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const handleApply = async (range: { from: string | null; to: string | null }) => {
    if (!range.from || !range.to) {
      setDates(null);
      setFlightData([]);
      return;
    }

    setDates({ from: range.from, to: range.to });

    if (!origin) {
      setAirportError(true);
      return;
    }

    setAirportError(false);

    try {
      const res = await fetch(
        `/api/flights?origin=${origin}&start=${range.from}&end=${range.to}`
      );
      const json = await res.json();

      if (!res.ok) throw new Error(json.error || "Something went wrong");

      setFlightData(json.data);
    } catch (err) {
      console.error("Flight fetch failed:", err);
      alert("Failed to fetch flight data. Please try again.");
    }
  };

  return (
    <div className={`flex flex-col lg:flex-row lg:h-screen min-h-screen transition-colors`}>
      {/* Sidebar */}
      <div className="w-full lg:w-[350px] flex-shrink-0 p-6 overflow-y-auto text-center z-10">
        <h1 className={`text-xl font-semibold mb-6 mt-4 md:mt-6 ${isDark ? 'text-white' : 'text-black'}`}>
          Choose Departure Airport
        </h1>
        <div className="space-y-4 max-w-md mx-auto">
          <AirportInput
            onAirportSelect={(iata) => {
              setOrigin(iata || null);
              setAirportError(false);
              setClearAirportInput(false);
            }}
            hasError={airportError}
            clearInput={clearAirportInput}
          />

          <DatePicker
            onDateRangeApply={handleApply}
            onClearAirport={() => {
              setFlightData([]);
              setOrigin(null);
              setClearAirportInput(true);
            }}
          />
        </div>
      </div>

      {/* Map */}
      <div className="flex-grow relative h-[70vh] lg:h-full">
        <Map flightData={flightData} />
      </div>
    </div>
  );
}
