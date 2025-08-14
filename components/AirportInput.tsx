// Updated AirportInput.tsx to remove data fetching and accept airports via props
"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useTheme } from "@/components/theme/ThemeContext"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "./ui/Button"

type Airport = {
  iata: string
  name: string
  city: string
  country: string
}

export default function AirportInput({
  onAirportSelect,
  hasError,
  clearInput,
  airports,
  initialValue,
}: {
  onAirportSelect: (iataCode: string | null) => void
  hasError?: boolean
  clearInput?: boolean
  airports: Airport[]
  initialValue?: string | null
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState("")
  const [suggestions, setSuggestions] = useState<Airport[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const { theme } = useTheme()
  const isDark = theme === "dark"
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLUListElement>(null)

  const restoredFromUrl = useRef(false)

  useEffect(() => {
    if (clearInput) {
      setQuery("")
      onAirportSelect(null)
    }
  }, [clearInput, onAirportSelect])

  useEffect(() => {
    if (restoredFromUrl.current || airports.length === 0) return

    const origin = searchParams.get("origin")
    if (origin) {
      const match = airports.find((a) => a.iata === origin.toUpperCase())
      if (match) {
        const display = `${match.iata} - ${match.city}`
        setQuery(display)
        onAirportSelect(match.iata)
        restoredFromUrl.current = true
      }
    }
  }, [searchParams, airports, onAirportSelect])

  useEffect(() => {
    if (initialValue && airports.length > 0 && !restoredFromUrl.current) {
      const match = airports.find((a) => a.iata === initialValue.toUpperCase())
      if (match) {
        const display = `${match.iata} - ${match.city}`
        setQuery(display)
        onAirportSelect(match.iata)
        restoredFromUrl.current = true
      }
    }
  }, [initialValue, airports, onAirportSelect])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length < 2) {
        setSuggestions([])
        return
      }

      const lower = query.toLowerCase()
      const filtered = airports.filter(
        (a) =>
          a.iata.toLowerCase().includes(lower) ||
          a.city.toLowerCase().includes(lower) ||
          a.name.toLowerCase().includes(lower)
      )

      setSuggestions(filtered.slice(0, 10))
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [query, airports])

  const handleSelect = (airport: Airport) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("origin", airport.iata)
    router.replace(`?${params.toString()}`)

    setQuery(`${airport.iata} - ${airport.city}`)
    setShowSuggestions(false)
    onAirportSelect(airport.iata)
  }

  const handleClear = () => {
    setQuery("")
    setShowSuggestions(false)
    setSuggestions([])

    const params = new URLSearchParams(searchParams.toString())
    params.delete("origin")
    router.replace(`?${params.toString()}`)
    onAirportSelect(null)

    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  return (
    <div className="relative w-full">
      <div className="relative">
        <div className={`absolute left-3 top-1/2 -translate-y-1/2`}>
          <Search className="h-4 w-4" />
        </div>

        <Input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            const value = e.target.value
            setQuery(value)
            setShowSuggestions(true)
            if (value === "") onAirportSelect(null)
          }}
          onFocus={() => {
            setIsFocused(true)
            if (query.length >= 2) setShowSuggestions(true)
          }}
          onBlur={() => setIsFocused(false)}
          placeholder="Search airports..."
          className={`pl-9 pr-9 py-6 transition-all ${isFocused ? (isDark ? "ring-1 ring-blue-500" : "ring-1 ring-blue-400") : ""
            } ${hasError
              ? "border-red-500 focus-visible:ring-red-500"
              : isDark
                ? "border-zinc-700 bg-zinc-800 text-white placeholder:text-gray-400"
                : "border-gray-700 text-gray-900 placeholder:text-gray-700"
            }`}
        />

        {query && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Clear</span>
          </Button>
        )}
      </div>

      {hasError && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-500 mt-1.5"
        >
          Please select an airport before searching
        </motion.p>
      )}

      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.ul
            ref={suggestionsRef}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-50 w-full mt-1 max-h-60 overflow-auto rounded-md border shadow-lg ${isDark ? "bg-zinc-800 border-zinc-700 text-white" : "bg-gray-100 border-gray-400 text-gray-900"
              }`}
          >
            {suggestions.map((airport) => (
              <li
                key={airport.iata}
                onClick={() => handleSelect(airport)}
                className={`px-3 py-2.5 cursor-pointer flex items-start transition-colors ${isDark ? "hover:bg-zinc-700" : "hover:bg-gray-100"
                  }`}
              >
                <div
                  className={`mr-2 mt-0.5 rounded-sm px-1 text-xs font-medium ${isDark ? "bg-blue-900 text-blue-200" : "bg-blue-100 text-blue-800"
                    }`}
                >
                  {airport.iata}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{airport.city}</div>
                  <div className={`text-xs truncate ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                    {airport.name}, {airport.country}
                  </div>
                </div>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}