"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { useTheme } from "@/components/theme/ThemeContext"
import { ArrowLeft, Plane, Hotel, Calendar, Users, ArrowRight, Clock, Luggage } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/Button"
import { Card, CardContent } from "@/components/ui/card"

// City images from Unsplash (free to use)
const cityImages = {
  paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80",
  rome: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&auto=format&fit=crop&q=80",
  barcelona: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop&q=80",
}

// Hotel images from Unsplash (free to use)
const hotelImages = {
  luxury: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80",
  midrange: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop&q=80",
  budget: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800&auto=format&fit=crop&q=80",
}

// Airline logos (using simple colored backgrounds with text)
const getAirlineLogo = (airline: string) => {
  const colors: Record<string, string> = {
    "Air France": "#002157",
    SAS: "#00205b",
    Lufthansa: "#05164d",
    Norwegian: "#d81939",
    Alitalia: "#006643",
    Ryanair: "#073590",
    Vueling: "#ffcc00",
    default: "#2563eb",
  }

  const color = colors[airline] || colors.default
  return `https://placehold.co/120x40/${color.replace("#", "")}/ffffff?text=${encodeURIComponent(airline)}`
}

// Update the city info objects to use the images
const cityInfo = {
  paris: {
    name: "Paris",
    country: "France",
    image: cityImages.paris,
    description:
      "Known as the 'City of Light', Paris is famous for its art, fashion, gastronomy, and culture. Home to iconic landmarks like the Eiffel Tower and the Louvre Museum.",
  },
  rome: {
    name: "Rome",
    country: "Italy",
    image: cityImages.rome,
    description:
      "The Eternal City is a treasure trove of ancient history, with landmarks like the Colosseum and Vatican City, combined with vibrant modern Italian culture and cuisine.",
  },
  barcelona: {
    name: "Barcelona",
    country: "Spain",
    image: cityImages.barcelona,
    description:
      "A seaside city known for its art and architecture, Barcelona features the fantastical Sagrada Família church and other modernist landmarks designed by Antoni Gaudí.",
  },
}

// Update the flight data to use the function for logos
const flightData = {
  paris: {
    selected: {
      airline: "Air France",
      flightNumber: "AF1234",
      departure: "Stockholm (ARN)",
      departureTime: "08:15",
      arrival: "Paris (CDG)",
      arrivalTime: "10:45",
      duration: "2h 30m",
      price: 249,
      date: "2025-06-15",
      logo: getAirlineLogo("Air France"),
      stops: 0,
      luggage: "23kg included",
    },
    alternatives: [
      {
        airline: "SAS",
        flightNumber: "SK1432",
        departure: "Stockholm (ARN)",
        departureTime: "06:30",
        arrival: "Paris (CDG)",
        arrivalTime: "09:10",
        duration: "2h 40m",
        price: 219,
        date: "2025-06-15",
        logo: getAirlineLogo("SAS"),
        stops: 0,
        luggage: "23kg included",
      },
      {
        airline: "Lufthansa",
        flightNumber: "LH5678",
        departure: "Stockholm (ARN)",
        departureTime: "10:20",
        arrival: "Paris (CDG)",
        arrivalTime: "13:45",
        duration: "3h 25m",
        price: 189,
        date: "2025-06-15",
        logo: getAirlineLogo("Lufthansa"),
        stops: 1,
        stopCity: "Frankfurt",
        luggage: "Carry-on only",
      },
      {
        airline: "Norwegian",
        flightNumber: "DY1290",
        departure: "Stockholm (ARN)",
        departureTime: "14:45",
        arrival: "Paris (ORY)",
        arrivalTime: "17:20",
        duration: "2h 35m",
        price: 159,
        date: "2025-06-15",
        logo: getAirlineLogo("Norwegian"),
        stops: 0,
        luggage: "Carry-on only",
      },
    ],
  },
  rome: {
    selected: {
      airline: "Alitalia",
      flightNumber: "AZ2468",
      departure: "Stockholm (ARN)",
      departureTime: "09:30",
      arrival: "Rome (FCO)",
      arrivalTime: "12:45",
      duration: "3h 15m",
      price: 299,
      date: "2025-07-10",
      logo: getAirlineLogo("Alitalia"),
      stops: 0,
      luggage: "23kg included",
    },
    alternatives: [
      {
        airline: "Ryanair",
        flightNumber: "FR3456",
        departure: "Stockholm (NYO)",
        departureTime: "07:15",
        arrival: "Rome (CIA)",
        arrivalTime: "10:30",
        duration: "3h 15m",
        price: 129,
        date: "2025-07-10",
        logo: getAirlineLogo("Ryanair"),
        stops: 0,
        luggage: "Carry-on only",
      },
      {
        airline: "SAS",
        flightNumber: "SK7890",
        departure: "Stockholm (ARN)",
        departureTime: "13:20",
        arrival: "Rome (FCO)",
        arrivalTime: "16:45",
        duration: "3h 25m",
        price: 279,
        date: "2025-07-10",
        logo: getAirlineLogo("SAS"),
        stops: 0,
        luggage: "23kg included",
      },
    ],
  },
  barcelona: {
    selected: {
      airline: "Vueling",
      flightNumber: "VY5678",
      departure: "Stockholm (ARN)",
      departureTime: "10:45",
      arrival: "Barcelona (BCN)",
      arrivalTime: "14:15",
      duration: "3h 30m",
      price: 219,
      date: "2025-08-05",
      logo: getAirlineLogo("Vueling"),
      stops: 0,
      luggage: "23kg included",
    },
    alternatives: [
      {
        airline: "Norwegian",
        flightNumber: "DY2468",
        departure: "Stockholm (ARN)",
        departureTime: "06:30",
        arrival: "Barcelona (BCN)",
        arrivalTime: "10:00",
        duration: "3h 30m",
        price: 189,
        date: "2025-08-05",
        logo: getAirlineLogo("Norwegian"),
        stops: 0,
        luggage: "Carry-on only",
      },
      {
        airline: "Ryanair",
        flightNumber: "FR1357",
        departure: "Stockholm (NYO)",
        departureTime: "15:20",
        arrival: "Barcelona (BCN)",
        arrivalTime: "18:55",
        duration: "3h 35m",
        price: 149,
        date: "2025-08-05",
        logo: getAirlineLogo("Ryanair"),
        stops: 0,
        luggage: "Carry-on only",
      },
    ],
  },
}

// Update the hotel data to use real images
const hotelData = {
  paris: {
    selected: {
      name: "Hôtel Le Marais",
      address: "25 Rue du Bourg Tibourg, 75004 Paris, France",
      rating: 4.5,
      price: 180,
      perNight: true,
      image: hotelImages.luxury,
      amenities: ["Free WiFi", "Breakfast included", "Air conditioning", "24-hour front desk"],
      description:
        "Located in the heart of Le Marais district, this boutique hotel offers elegant rooms with modern amenities and is within walking distance of major attractions.",
    },
    alternatives: [
      {
        name: "Citadines Saint-Germain-des-Prés",
        address: "53 Ter Quai des Grands Augustins, 75006 Paris, France",
        rating: 4.3,
        price: 210,
        perNight: true,
        image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop&q=80",
        amenities: ["Free WiFi", "Kitchenette", "Air conditioning", "Laundry facilities"],
        description:
          "Modern apartment-style accommodations in the Saint-Germain district, perfect for longer stays with all the comforts of home.",
      },
      {
        name: "Ibis Paris Eiffel Tower",
        address: "2 Rue Cambronne, 75015 Paris, France",
        rating: 3.8,
        price: 120,
        perNight: true,
        image: hotelImages.budget,
        amenities: ["Free WiFi", "Restaurant", "Bar", "24-hour reception"],
        description:
          "Budget-friendly hotel with comfortable rooms and a great location near the Eiffel Tower and public transportation.",
      },
      {
        name: "Le Meurice",
        address: "228 Rue de Rivoli, 75001 Paris, France",
        rating: 4.9,
        price: 850,
        perNight: true,
        image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&auto=format&fit=crop&q=80",
        amenities: ["Free WiFi", "Spa", "Fine dining restaurant", "Concierge service", "Luxury amenities"],
        description:
          "Luxury palace hotel offering opulent accommodations with stunning views of the Tuileries Garden and exceptional service.",
      },
    ],
  },
  rome: {
    selected: {
      name: "Hotel Artemide",
      address: "Via Nazionale 22, 00184 Rome, Italy",
      rating: 4.7,
      price: 220,
      perNight: true,
      image: hotelImages.luxury,
      amenities: ["Free WiFi", "Breakfast included", "Rooftop terrace", "Spa"],
      description:
        "Elegant hotel in a historic building on Via Nazionale, offering luxurious rooms and excellent amenities including a rooftop restaurant.",
    },
    alternatives: [
      {
        name: "Hotel Colosseum",
        address: "Via Sforza 10, 00184 Rome, Italy",
        rating: 4.1,
        price: 150,
        perNight: true,
        image: hotelImages.midrange,
        amenities: ["Free WiFi", "Breakfast available", "Rooftop terrace", "Air conditioning"],
        description: "Charming hotel in a quiet neighborhood within walking distance of the Colosseum and Roman Forum.",
      },
      {
        name: "The Inn at the Roman Forum",
        address: "Via degli Ibernesi 30, 00184 Rome, Italy",
        rating: 4.8,
        price: 320,
        perNight: true,
        image: "https://images.unsplash.com/photo-1549294413-26f195471c9a?w=800&auto=format&fit=crop&q=80",
        amenities: ["Free WiFi", "Breakfast included", "Rooftop terrace", "Ancient ruins on-site"],
        description:
          "Luxury boutique hotel housed in a historic building with its own ancient Roman ruins and a rooftop terrace with panoramic views.",
      },
    ],
  },
  barcelona: {
    selected: {
      name: "H10 Catalunya Plaza",
      address: "Plaça Catalunya 7, 08002 Barcelona, Spain",
      rating: 4.6,
      price: 195,
      perNight: true,
      image: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&auto=format&fit=crop&q=80",
      amenities: ["Free WiFi", "Breakfast included", "Bar", "24-hour reception"],
      description:
        "Boutique hotel in a historic building overlooking Plaça Catalunya, offering stylish rooms and excellent service in the heart of Barcelona.",
    },
    alternatives: [
      {
        name: "Hotel Arts Barcelona",
        address: "Marina 19-21, 08005 Barcelona, Spain",
        rating: 4.8,
        price: 450,
        perNight: true,
        image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&auto=format&fit=crop&q=80",
        amenities: ["Free WiFi", "Outdoor pool", "Spa", "Multiple restaurants", "Beachfront"],
        description:
          "Luxury beachfront hotel with stunning views of the Mediterranean Sea, featuring contemporary design and world-class amenities.",
      },
      {
        name: "Ibis Barcelona Centro",
        address: "Carrer de la Riera Alta 23, 08001 Barcelona, Spain",
        rating: 3.9,
        price: 110,
        perNight: true,
        image: hotelImages.budget,
        amenities: ["Free WiFi", "Bar", "24-hour reception", "Air conditioning"],
        description:
          "Modern budget hotel offering comfortable rooms and a convenient location near Las Ramblas and public transportation.",
      },
    ],
  },
}

export default function DetailsComponent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const { theme } = useTheme()
  const isDark = theme === "dark"

  const [destination, setDestination] = useState<string>("")
  const [city, setCity] = useState<any>(null)
  const [flights, setFlights] = useState<any>(null)
  const [hotels, setHotels] = useState<any>(null)
  const [totalPrice, setTotalPrice] = useState<number>(0)

  // Get destination from URL params
  useEffect(() => {
    if (params.destination) {
      const dest = Array.isArray(params.destination)
        ? params.destination[0].toLowerCase()
        : params.destination.toLowerCase()

      setDestination(dest)

      // Set data based on destination
      if (cityInfo[dest as keyof typeof cityInfo]) {
        setCity(cityInfo[dest as keyof typeof cityInfo])
      }

      if (flightData[dest as keyof typeof flightData]) {
        setFlights(flightData[dest as keyof typeof flightData])
      }

      if (hotelData[dest as keyof typeof hotelData]) {
        setHotels(hotelData[dest as keyof typeof hotelData])
      }
    }
  }, [params])

  // Calculate total price
  useEffect(() => {
    if (flights?.selected && hotels?.selected) {
      // Assume 3 nights stay for hotel
      const hotelTotal = hotels.selected.price * 3
      setTotalPrice(flights.selected.price + hotelTotal)
    }
  }, [flights, hotels])

  if (!city || !flights || !hotels) {
    return (
      <div className="container flex justify-center mt-64 mx-auto px-4 py-8 text-center">
        <div className="h-16 w-16 border-2 border-current border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back button */}
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Map
        </Link>
      </div>

      {/* Destination header */}
      <div className="relative rounded-lg overflow-hidden mb-8">
        <Image
          src={city.image || "/placeholder.svg"}
          alt={city.name}
          width={800}
          height={300}
          className="w-full h-64 object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
          <div className="p-6 text-white">
            <h1 className="text-3xl md:text-4xl font-bold">
              {city.name}, {city.country}
            </h1>
            <p className="mt-2 max-w-2xl">{city.description}</p>
          </div>
        </div>
      </div>

      {/* Trip summary */}
      <div className="mb-8">
        <div className={`p-4 rounded-lg ${isDark ? "bg-zinc-800" : "bg-gray-50 shadow-xl"} mb-4`}>
          <h2 className="text-xl font-bold mb-2">Trip Summary</h2>
          <div className="flex flex-wrap justify-between items-center">
            <div className="flex items-center mb-2 md:mb-0">
              <Calendar className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
              <span>
                Dates: {flights.selected.date} -{" "}
                {
                  new Date(new Date(flights.selected.date).getTime() + 3 * 24 * 60 * 60 * 1000)
                    .toISOString()
                    .split("T")[0]
                }
              </span>
            </div>
            <div className="flex items-center mb-2 md:mb-0">
              <Users className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
              <span>Travelers: 1 Adult</span>
            </div>
            <div className="font-bold text-lg">Total: ${totalPrice}</div>
          </div>
        </div>
      </div>

      {/* Selected flight and hotel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {/* Selected flight */}
        <Card className={isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-50"}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold flex items-center">
                <Plane className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                Selected Flight
              </h2>
              <div className="text-lg font-bold text-blue-600 dark:text-blue-400">${flights.selected.price}</div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex-shrink-0">
                <Image
                  src={flights.selected.logo || "/placeholder.svg"}
                  alt={flights.selected.airline}
                  width={120}
                  height={40}
                  className="h-8 object-contain"
                  unoptimized
                />
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {flights.selected.airline} • {flights.selected.flightNumber}
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{flights.selected.departureTime}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{flights.selected.departure}</div>
              </div>

              <div className="flex-1 mx-4 px-4">
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-gray-300 dark:border-gray-600 w-full"></div>
                  <div className="absolute bg-gray-50 dark:bg-zinc-800 px-2 text-xs text-gray-500 dark:text-gray-400">
                    {flights.selected.duration}
                  </div>
                </div>
                <div className="text-center text-xs mt-2 text-gray-500 dark:text-gray-400">
                  {flights.selected.stops === 0 ? "Direct" : `${flights.selected.stops} stop`}
                </div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold">{flights.selected.arrivalTime}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{flights.selected.arrival}</div>
              </div>
            </div>

            <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 mt-4">
              <Luggage className="h-4 w-4 mr-2" />
              {flights.selected.luggage}
            </div>

            <Button className="w-full mt-4">Change Flight</Button>
          </CardContent>
        </Card>

        {/* Selected hotel */}
        <Card className={isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-50"}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold flex items-center">
                <Hotel className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
                Selected Hotel
              </h2>
              <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                ${hotels.selected.price} <span className="text-sm font-normal">/night</span>
              </div>
            </div>

            <div className="mb-4">
              <Image
                src={hotels.selected.image || "/placeholder.svg"}
                alt={hotels.selected.name}
                width={300}
                height={200}
                className="w-full h-48 object-cover rounded-md"
                unoptimized
              />
            </div>

            <h3 className="text-lg font-bold mb-1">{hotels.selected.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{hotels.selected.address}</p>

            <div className="flex items-center mb-3">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className={`w-4 h-4 ${i < Math.floor(hotels.selected.rating) ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="ml-1 text-sm text-gray-500 dark:text-gray-400">{hotels.selected.rating}/5</span>
            </div>

            <p className="text-sm mb-3">{hotels.selected.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {hotels.selected.amenities.map((amenity: string, index: number) => (
                <span
                  key={index}
                  className={`text-xs px-2 py-1 rounded-full ${isDark ? "bg-zinc-700 text-zinc-300" : "bg-gray-50 text-gray-800"}`}
                >
                  {amenity}
                </span>
              ))}
            </div>

            <Button className="w-full mt-2">Change Hotel</Button>
          </CardContent>
        </Card>
      </div>

      {/* Alternative flights */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4 flex items-center">
          <Plane className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
          Alternative Flights
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {flights.alternatives.map((flight: any, index: number) => (
            <Card
              key={index}
              className={`${isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-50"} hover:shadow-md transition-shadow`}
            >
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-shrink-0">
                    <Image
                      src={flight.logo || "/placeholder.svg"}
                      alt={flight.airline}
                      width={120}
                      height={40}
                      className="h-6 object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="text-lg font-bold text-blue-600 dark:text-blue-400">${flight.price}</div>
                </div>

                <div className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                  {flight.airline} • {flight.flightNumber}
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div className="text-center">
                    <div className="text-lg font-bold">{flight.departureTime}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{flight.departure}</div>
                  </div>

                  <div className="flex-1 mx-2">
                    <div className="relative flex items-center justify-center">
                      <div className="border-t border-gray-300 dark:border-gray-600 w-full"></div>
                      <ArrowRight className="absolute h-3 w-3 text-gray-400" />
                    </div>
                    <div className="text-center text-xs mt-1 text-gray-500 dark:text-gray-400">
                      {flight.stops === 0 ? "Direct" : `${flight.stops} stop`}
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-lg font-bold">{flight.arrivalTime}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{flight.arrival}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {flight.duration}
                  </div>
                  <div className="flex items-center">
                    <Luggage className="h-3 w-3 mr-1" />
                    {flight.luggage}
                  </div>
                </div>

                <Button variant="outline" size="sm" className="w-full mt-2">
                  Select This Flight
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Alternative hotels */}
      <div>
        <h2 className="text-2xl font-bold mb-4 flex items-center">
          <Hotel className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
          Alternative Hotels
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hotels.alternatives.map((hotel: any, index: number) => (
            <Card
              key={index}
              className={`${isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-50"} hover:shadow-md transition-shadow`}
            >
              <CardContent className="p-0">
                <div className="relative">
                  <Image
                    src={hotel.image || "/placeholder.svg"}
                    alt={hotel.name}
                    width={300}
                    height={200}
                    className="w-full h-48 object-cover"
                    unoptimized
                  />
                  <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-sm font-bold">
                    ${hotel.price}/night
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-bold mb-1">{hotel.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{hotel.address}</p>

                  <div className="flex items-center mb-3">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${i < Math.floor(hotel.rating) ? "text-yellow-400" : "text-gray-300 dark:text-gray-600"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                    <span className="ml-1 text-sm text-gray-500 dark:text-gray-400">{hotel.rating}/5</span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {hotel.amenities.slice(0, 3).map((amenity: string, i: number) => (
                      <span
                        key={i}
                        className={`text-xs px-2 py-1 rounded-full ${isDark ? "bg-zinc-700 text-zinc-300" : "bg-gray-50 text-gray-800"}`}
                      >
                        {amenity}
                      </span>
                    ))}
                    {hotel.amenities.length > 3 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        +{hotel.amenities.length - 3} more
                      </span>
                    )}
                  </div>

                  <p className="text-sm mb-4 line-clamp-2">{hotel.description}</p>

                  <Button variant="outline" size="sm" className="w-full">
                    Select This Hotel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Book now button */}
      <div className="mt-12 text-center">
        <Button size="lg" className="px-8">
          Book This Trip for ${totalPrice}
        </Button>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Includes flight and 3 nights accommodation</p>
      </div>
    </div>
  )
}
