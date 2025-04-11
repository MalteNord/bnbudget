"use client"
import { useTheme } from "@/components/ThemeContext"

export default function Footer() {
  const { theme } = useTheme()
  const isDark = theme === "dark"

  return (
    <footer
      className={`w-full border-t ${isDark ? "border-zinc-700" : "border-gray-300"} mt-16 py-6 text-sm ${
        isDark ? "text-zinc-400" : "text-gray-500"
      }`}
    >
      <div className="container mx-auto px-6 flex flex-row justify-center sm:justify-between items-center gap-4 text-center flex-wrap">
        <div className="flex items-center gap-2">
          <span className="sm:hidden">&copy; {new Date().getFullYear()} BnBudget.</span>
          <span className="hidden sm:inline">&copy; {new Date().getFullYear()} BnBudget. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
