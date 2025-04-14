"use client"

import { useTheme } from "@/components/theme/ThemeContext"
import { Plane, Calendar, MapPin, Info, MousePointerClick, Compass } from "lucide-react"
import TransitionWrapper from "@/components/TransitionWrapper"
import Link from "next/link"
import { Button } from "@/components/ui/Button"

export default function AboutComponent() {
    const { theme } = useTheme()
    const isDark = theme === "dark"

    return (
        <TransitionWrapper>
            <main className="max-w-4xl mx-auto px-4 py-16">
                <h1 className={`text-4xl font-bold text-center mb-12 ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                    About
                </h1>

                <section className="mb-16">
                    <div className={`flex items-center justify-center mb-4 gap-2 ${isDark ? "text-blue-400" : "text-blue-700"}`}>
                        <Info className="h-6 w-6" />
                        <h2 className="text-2xl font-semibold">What is BnBudget?</h2>
                    </div>
                    <p className={`text-lg text-center ${isDark ? "text-gray-300" : "text-black"}`}>
                        <strong>BnBudget</strong> is a travel budget planner — a web app that helps you quickly estimate the total cost of a trip.
                        It combines flight and hotel pricing in one simple view, so you can easily compare destinations based on your budget.
                    </p>
                    <p className={`text-lg mt-4 text-center ${isDark ? "text-gray-300" : "text-black"}`}>
                        With a visual, map-based interface and real-time pricing, BnBudget takes the guesswork out of trip planning.
                        Whether you're hunting for weekend getaways or long adventures, this tool helps you make informed travel decisions.
                    </p>
                </section>

                <section className="mb-16">
                    <div className={`flex items-center justify-center mb-4 gap-2 ${isDark ? "text-green-400" : "text-green-700"}`}>
                        <Compass className="h-6 w-6" />
                        <h2 className="text-2xl font-semibold">How It Works</h2>
                    </div>
                    <ol className={`space-y-6 text-lg list-decimal list-inside ${isDark ? "text-gray-300" : "text-black"}`}>
                        <li className="flex items-start gap-3">
                            <MapPin className={`h-5 w-5 mt-1 ${isDark ? "text-pink-400" : "text-pink-700"}`} />
                            <span>
                                <strong>Choose Your Departure:</strong> Set where you’re flying from.
                            </span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Calendar className={`h-5 w-5 mt-1 ${isDark ? "text-blue-400" : "text-blue-700"}`} />
                            <span>
                                <strong>Pick Your Dates:</strong> Use the datepicker to choose when you want to travel and press <em>Apply</em>.
                            </span>
                        </li>
                        <li className="flex items-start gap-3">
                            <Plane className={`h-5 w-5 mt-1 ${isDark ? "text-purple-400" : "text-purple-700"}`} />
                            <span>
                                <strong>Explore the Map:</strong> Markers will appear showing total trip cost (flight + hotel).
                            </span>
                        </li>
                        <li className="flex items-start gap-3">
                            <MousePointerClick className={`h-5 w-5 mt-1 ${isDark ? "text-yellow-300" : "text-yellow-600"}`} />
                            <span>
                                <strong>Click a Marker:</strong> See detailed breakdowns in a popup — flights, hotels, even beer prices 🍻.
                            </span>
                        </li>
                    </ol>
                </section>

                <section className="mb-16">
                    <div className={`flex items-center justify-center mb-4 gap-2 ${isDark ? "text-indigo-400" : "text-indigo-700"}`}>
                        <Plane className="h-6 w-6" />
                        <h2 className="text-2xl font-semibold">Why I Built This</h2>
                    </div>
                    <p className={`text-lg text-center ${isDark ? "text-gray-300" : "text-black"}`}>
                        I created BnBudget as a hobby project. I thought it would be a fun and useful idea to have everything combined
                        — flights, hotels, and other cost indicators — into one visual tool. It makes it easier to estimate how much
                        a trip might cost without jumping between different websites.
                    </p>
                    <p className={`text-lg mt-4 text-center ${isDark ? "text-gray-300" : "text-black"}`}>
                        The beer price? That’s a classic reference — a fun and relatable way to measure how cheap or expensive a country is 🍺.
                    </p>
                </section>

                <div className="text-center mt-12">
                    <Link href="/">
                        <Button
                            size="lg"
                            className={`
                                px-6 py-3 text-base font-semibold rounded-full shadow-md
                                transition-all duration-200 ease-in-out transform cursor-pointer
                                hover:scale-[1.02] active:scale-95
                                ${isDark
                                    ? "bg-zinc-200 text-black hover:bg-zinc-400"
                                    : "bg-zinc-800 text-white hover:bg-zinc-600"}`}
                        >
                            🌍 Start Exploring
                        </Button>
                    </Link>
                </div>



            </main>
        </TransitionWrapper>
    )
}
