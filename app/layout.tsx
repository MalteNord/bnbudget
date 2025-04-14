import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme/ThemeContext"
import ThemeRoot from "@/components/theme/ThemeRoot"

export const metadata: Metadata = {
  title: "BnBudget",
  description: "Cheap Travels",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ThemeProvider>
      <ThemeRoot>{children}</ThemeRoot>
    </ThemeProvider>
  )
}
