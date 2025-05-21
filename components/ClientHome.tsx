"use client";

import { useTransition, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Plane, Calendar, MapPin } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeContext";
import AirportInput from "./AirportInput";
import DatePicker from "./DatePicker";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import useNavigationPending from "@/hooks/useNavigationPending";
import LoadingOverlay from "@/components/LoadingOverlay";
// Export types for use in app/page.tsx
export type Airport = {
  iata: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  name: string;
};

export type EnrichedFlight = {
  destination: string;
  price: string;
  coords: [number, number];
  beerPrice?: number;
  hotelPrice?: number;
  totalPrice?: number;
  city?: string;
  country?: string;
};

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

export default function ClientHome({
  airports,
  beerPrices,
  initialFlights,
  initialOrigin,
  initialDates,
}: {
  airports: Airport[];
  beerPrices: Record<string, number>;
  initialFlights: EnrichedFlight[];
  initialOrigin: string | null;
  initialDates: { from: string; to: string } | null;
}) {
  const [origin, setOrigin] = useState<string | null>(initialOrigin);
  const [showResults, setShowResults] = useState(initialFlights.length > 0);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { push, pending: navigating } = useNavigationPending();



  const handleApply = (range: { from: string; to: string }) => {
    if (!origin) {
      alert("Please select a departure airport.");
      return;
    }
    const params = new URLSearchParams({
      origin,
      from: range.from,
      to: range.to,
    });
    setLoading(true);
    router.push(`/?${params.toString()}`);
  };

  useEffect(() => {
    setLoading(false);
  }, [initialFlights]);

  return (
    <div className="min-h-screen transition-colors">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className={`text-3xl md:text-4xl font-bold mb-2 ${isDark ? "text-white" : "text-gray-800"}`}>
            Flight Explorer
          </h1>
          <p className={`text-lg ${isDark ? "text-gray-300" : "text-gray-600"}`}>
            Discover affordable flights from your location
          </p>
        </motion.div>

        <div className="relative flex flex-col lg:flex-row gap-6 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="w-full lg:w-[380px] flex-shrink-0"
          >
            <Card className={`${isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-100"} shadow-lg`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Plane className={`h-5 w-5 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                  <h2 className={`text-xl font-semibold ${isDark ? "text-white" : "text-gray-800"}`}>
                    Search Flights
                  </h2>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4" />
                        Departure Airport
                      </div>
                    </label>
                    <AirportInput
                      airports={airports}
                      onAirportSelect={(iata) => setOrigin(iata || null)}
                    />
                  </div>

                  <div className={`h-px w-full ${isDark ? "bg-zinc-700" : "bg-gray-200"}`} />

                  <div className="space-y-2">
                    <label className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4" />
                        Travel Dates
                      </div>
                    </label>
                    <DatePicker onDateRangeApply={handleApply} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {showResults && initialFlights.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`mt-4 p-4 rounded-lg ${isDark ? "bg-zinc-800 text-white" : "bg-gray-100 text-gray-800"} shadow-xl`}
              >
                <p className="font-medium">Found {initialFlights.length} destinations</p>
                <p className="text-sm mt-1 opacity-80">Explore the map to see prices and details</p>
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="relative z-0 flex-grow h-[70vh] lg:h-[80vh] rounded-lg overflow-hidden shadow-lg border"
          >
            <Map flightData={initialFlights} loading={loading} />
            {isPending && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70 dark:bg-black/50 z-10">
                <div className="w-12 h-12 border-4 border-current border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            {loading && <LoadingOverlay />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
