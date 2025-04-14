"use client"
import { useTheme } from "@/components/theme/ThemeContext"
import { Sun, Moon } from "lucide-react"
import { motion } from "framer-motion"

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const isDark = theme === "dark"

    return (
        <button
            onClick={toggleTheme}
            className={`w-16 h-8 rounded-full flex items-center px-1 relative transition-colors ${isDark ? "bg-zinc-600" : "bg-gray-300"
                }`}
            aria-label="Toggle theme"
        >

            {/* Icon container */}
            <motion.div
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-md absolute top-1 ${isDark ? "right-1" : "left-1"
                    }`}
            >
                {isDark ? <Moon className="w-4 h-4 text-black" /> : <Sun className="w-4 h-4 text-yellow-500" />}
            </motion.div>
        </button>
    )
}
