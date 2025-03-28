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
          const res = await fetch(`/api/flights?origin=${origin}&start=${range.from}&end=${range.to}`);
          const json = await res.json();
      
          if (!res.ok) throw new Error(json.error || "Something went wrong");
      
          setFlightData(json.data);
        } catch (err) {
          console.error("Flight fetch failed:", err);
          alert("Failed to fetch flight data. Please try again.");
        }
      };
      

    return (
        <div className="space-y-6">
            <AirportInput onAirportSelect={setOrigin} />
            <DatePicker onDateRangeApply={handleApply} />
            <Map flightData={flightData} />
        </div>
    );
}

