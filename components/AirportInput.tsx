"use client";

import { useState, useEffect } from "react";

type Airport = {
  iata: string;
  name: string;
  city: string;
  country: string;
};

export default function AirportInput({
  onAirportSelect,
}: {
  onAirportSelect: (iataCode: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [airports, setAirports] = useState<Airport[]>([]);
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const loadAirports = async () => {
      const res = await fetch("/airports.json");
      const data = await res.json();
      setAirports(data);
    };
    loadAirports();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length < 2) return;

      const lower = query.toLowerCase();
      const filtered = airports.filter(
        (a) =>
          a.iata.toLowerCase().includes(lower) ||
          a.city.toLowerCase().includes(lower) ||
          a.name.toLowerCase().includes(lower)
      );

      setSuggestions(filtered.slice(0, 20)); // limit for performance
      setShowSuggestions(true);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query, airports]);

  return (
    <div className="relative w-[300px] mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value); // Preserve original casing for flexible search
          setShowSuggestions(true);
        }}
        placeholder="Stockholm..."
        className="w-full p-3 border border-zinc-500 rounded shadow-sm"
      />
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute bg-zinc-900 border w-full mt-1 max-h-40 overflow-auto rounded shadow-md z-50">
          {suggestions.map((airport) => (
            <li
              key={airport.iata}
              onClick={() => {
                onAirportSelect(airport.iata);
                setQuery(`${airport.iata} - ${airport.city}`);
                setShowSuggestions(false);
              }}
              className="p-2 hover:bg-zinc-800 cursor-pointer"
            >
              {airport.iata} - {airport.city} ({airport.name})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
