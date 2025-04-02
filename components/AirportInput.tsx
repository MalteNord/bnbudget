"use client";

import { useState, useEffect } from "react";

type Airport = {
  iataCode: string;
  name: string;
  address: { cityName: string };
};

export default function AirportInput({
  onAirportSelect,
}: {
  onAirportSelect: (iataCode: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [airports, setAirports] = useState<Airport[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length < 2) return;

      const fetchSuggestions = async () => {
        const res = await fetch(`/api/airports?keyword=${query}`);
        const result = await res.json();
        setAirports(result.data || []);
        setShowSuggestions(true);
      };

      fetchSuggestions();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value.toUpperCase());
          setShowSuggestions(true);
        }}
        placeholder="Enter Departure Airport"
        className="w-full p-3 border border-zinc-500 rounded shadow-sm"
      />
      {showSuggestions && airports.length > 0 && (
        <ul className="absolute bg-white border w-full mt-1 max-h-60 overflow-auto rounded shadow-md z-50">
          {airports.map((airport) => (
            <li
              key={airport.iataCode}
              onClick={() => {
                onAirportSelect(airport.iataCode);
                setQuery(`${airport.iataCode} - ${airport.address.cityName}`);
                setShowSuggestions(false);
              }}
              className="p-2 hover:bg-gray-100 cursor-pointer"
            >
              {airport.iataCode} - {airport.address.cityName} ({airport.name})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
