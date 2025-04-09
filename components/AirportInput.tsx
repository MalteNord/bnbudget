"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Airport = {
  iata: string;
  name: string;
  city: string;
  country: string;
  clearInput?: boolean;

};

export default function AirportInput({
  onAirportSelect,
  hasError,
  clearInput,
}: {
  onAirportSelect: (iataCode: string | null) => void;
  hasError?: boolean;
  clearInput?: boolean;
}) {

  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [airports, setAirports] = useState<Airport[]>([]);
  const [suggestions, setSuggestions] = useState<Airport[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const restoredFromUrl = useRef(false); // 🧠 prevent double-init

  //clear
  useEffect(() => {
    if (clearInput) {
      setQuery("");
      onAirportSelect(null);
    }
  }, [clearInput, onAirportSelect]);
  

  // Load airport list
  useEffect(() => {
    const loadAirports = async () => {
      const res = await fetch("/airports.json");
      const data = await res.json();
      setAirports(data);
    };
    loadAirports();
  }, []);

  // Restore from URL only once on initial load
  useEffect(() => {
    if (restoredFromUrl.current || airports.length === 0) return;

    const origin = searchParams.get("origin");
    if (origin) {
      const match = airports.find((a) => a.iata === origin.toUpperCase());
      if (match) {
        const display = `${match.iata} - ${match.city}`;
        setQuery(display);
        onAirportSelect(match.iata);
        restoredFromUrl.current = true;
      }
    }
  }, [searchParams, airports, onAirportSelect]);

  // Debounced search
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

      setSuggestions(filtered.slice(0, 20));
      setShowSuggestions(true);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query, airports]);

  const handleSelect = (airport: Airport) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("origin", airport.iata);
    router.replace(`?${params.toString()}`);

    setQuery(`${airport.iata} - ${airport.city}`);
    setShowSuggestions(false);
    onAirportSelect(airport.iata);
  };

  const handleClear = () => {
    setQuery("");
    setShowSuggestions(false);

    const params = new URLSearchParams(searchParams.toString());
    params.delete("origin");
    router.replace(`?${params.toString()}`);
    onAirportSelect(null); // ⛔ inform parent it's cleared
  };

  return (
    <div className="relative w-[300px] mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          const value = e.target.value;
          setQuery(value);
          setShowSuggestions(true);

          if (value === "") {
            handleClear();
          }
        }}
        placeholder="Stockholm..."
        className={`w-full p-3 border rounded shadow-sm transition ${
          hasError ? "border-red-500" : "border-zinc-500"
        }`}
      />

      {hasError && (
        <p className="text-sm text-red-500 mt-1">
          Please select an airport before applying.
        </p>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute bg-zinc-900 border w-full mt-1 max-h-40 overflow-auto rounded shadow-md z-50">
          {suggestions.map((airport) => (
            <li
              key={airport.iata}
              onClick={() => handleSelect(airport)}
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
