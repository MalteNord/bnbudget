"use client";

import { useState } from "react";
import AirportInput from "./AirportInput";
import DatePicker from "./DatePicker";
const Map = dynamic(() => import("@/components/Map"), { ssr: false });
import dynamic from "next/dynamic";

export default function ClientHome() {
  const [origin, setOrigin] = useState<string | null>(null);
  const [dates, setDates] = useState<{ from: string; to: string } | null>(null);
  const [flightData, setFlightData] = useState<any[]>([]);

  const handleApply = async (range: { from: string; to: string }) => {
    setDates(range);
    if (!origin) return alert("Please select an origin airport");
  
    try {
      const res = await fetch(
        `/api/flights?origin=${origin}&start=${range.from}&end=${range.to}`
      );
      const json = await res.json();
  
      console.log("✈️ Flights response:", json); // <-- Add this
  
      if (!res.ok) throw new Error(json.error || "Something went wrong");
  
      setFlightData(json.data);
    } catch (err) {
      console.error("Flight fetch failed:", err);
      alert("Failed to fetch flight data. Please try again.");
    }
  };
  

  return (
    <div className="flex flex-col lg:flex-row lg:h-screen min-h-screen text-white">
      {/* Sidebar */}
      <div className="w-full lg:w-[350px] flex-shrink-0 p-6 overflow-y-auto text-center z-10">
        <h1 className="text-xl font-semibold mb-6 mt-4 md:mt-6">Choose Departure Airport</h1>
        <div className="space-y-4 max-w-md mx-auto">
          <AirportInput onAirportSelect={setOrigin} />
          <DatePicker onDateRangeApply={handleApply} />
        </div>
      </div>

      {/* Map */}
      <div className="flex-grow relative h-[70vh] lg:h-full">
        <Map flightData={flightData} />
      </div>
    </div>

  );
}
