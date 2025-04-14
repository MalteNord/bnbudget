"use client"

import { useTheme } from "./theme/ThemeContext"
import React from "react"
import Header from "./Header"
import Footer from "./Footer"

export default function ThemeRoot({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme()

  return (
    <html lang="en" className={theme} suppressHydrationWarning>
      <body
        className={`font-sans min-h-screen flex flex-col transition-colors duration-200 ${theme === "dark"
          ? "bg-zinc-900 text-zinc-100"
          : "bg-gray-50 text-zinc-900"
          }`}
      >
        <Header />
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
