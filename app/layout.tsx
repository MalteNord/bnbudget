import type { Metadata } from "next"
import { Poppins } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme/ThemeContext"
import ThemeRoot from "@/components/ThemeRoot"

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
})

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
