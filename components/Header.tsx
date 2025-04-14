"use client"
import Link from "next/link"
import Image from "next/image"
import ThemeToggle from "./theme/ThemeToggle"
import { useTheme } from "@/components/theme/ThemeContext"

export default function Header() {
  const { theme } = useTheme()
  const logoSrc = theme === "dark" ? "/images/darkmode_logo.png" : "/images/lightmode_logo.png"

  return (
    <header className="px-6 mt-4 pb-4 flex justify-between items-center">
      <div className="flex items-center space-x-4">
        <Link href="/">
          <Image
            src={logoSrc || "/placeholder.svg"}
            alt="BnBudget Logo"
            width={100}
            height={40}
            priority
            onError={(e) => {
              // Fallback if image doesn't load
              const target = e.target as HTMLImageElement
              target.src = "/placeholder.svg?height=40&width=100"
            }}
          />
        </Link>
        <Link href="/about" className="hover:underline text-sm font-medium mt-1">
          About
        </Link>
      </div>
      <div>
        <ThemeToggle />
      </div>
    </header>
  )
}
