"use client";

import { useTransition } from "react";
import { Plane, Calendar, MapPin } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeContext";
import AirportInput from "./AirportInput";
import DatePicker from "./DatePicker";
import { Card, CardContent } from "@/components/ui/card";
import { Airport } from "./ClientHome";
import { searchFlightsAction } from "@/app/actions";

interface SearchFormProps {
    airports: Airport[];
    onSearch: (flights: any[]) => void;
    onSearchStart?: () => void;
    initialOrigin?: string | null;
}

export default function SearchForm({ airports, onSearch, onSearchStart, initialOrigin }: SearchFormProps) {
    const [isPending, startTransition] = useTransition();
    const { theme } = useTheme();
    const isDark = theme === "dark";

    const handleDateRangeApply = async (range: { from: string; to: string }) => {
        // Get the current origin value
        const originInput = document.getElementById("origin") as HTMLInputElement;
        const origin = originInput?.value;

        if (!origin) {
            alert("Please select a departure airport.");
            return;
        }

        // Trigger loading state immediately
        onSearchStart?.();

        startTransition(async () => {
            try {
                const formData = new FormData();
                formData.append("origin", origin);
                formData.append("from", range.from);
                formData.append("to", range.to);

                console.log("🔍 Starting flight search for:", { origin, from: range.from, to: range.to });
                const flights = await searchFlightsAction(formData);
                console.log("✅ Search completed, found flights:", flights.length);
                onSearch(flights);
            } catch (error) {
                console.error("❌ Search failed:", error);
                // Even if search fails, call onSearch with empty array to complete the search state
                onSearch([]);
            }
        });
    };

    return (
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
                            onAirportSelect={(iata) => {
                                // Update hidden input when airport is selected
                                const input = document.getElementById("origin") as HTMLInputElement;
                                if (input) input.value = iata || "";
                            }}
                            initialValue={initialOrigin}
                        />
                        <input type="hidden" name="origin" id="origin" required />
                    </div>

                    <div className={`h-px w-full ${isDark ? "bg-zinc-700" : "bg-gray-200"}`} />

                    <div className="space-y-2">
                        <label className={`text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4" />
                                Travel Dates
                            </div>
                        </label>
                        <DatePicker onDateRangeApply={handleDateRangeApply} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
