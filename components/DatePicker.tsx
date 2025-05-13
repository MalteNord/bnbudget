"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DayPicker, type DateRange } from "react-day-picker";
import { parseISO, isValid, format, addDays } from "date-fns";
import { Calendar } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

export default function DatePicker({
  onDateRangeApply,
}: {
  onDateRangeApply: (range: { from: string; to: string }) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [range, setRange] = useState<DateRange>();
  const [isLoading, setIsLoading] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Initialize from URL
  useEffect(() => {
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    if (from) {
      const parsedStart = parseISO(from);
      const parsedEnd = to ? parseISO(to) : undefined;
      if (isValid(parsedStart)) {
        setRange({
          from: parsedStart,
          to: parsedEnd && isValid(parsedEnd) ? parsedEnd : undefined,
        });
      }
    }
  }, [searchParams]);

  const clearDates = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("from");
    params.delete("to");
    params.delete("origin");
    router.replace(`?${params.toString()}`);
    setRange(undefined);
    setIsCalendarOpen(false);
  };

  const handleApply = () => {
    if (range?.from && range?.to) {
      setIsLoading(true);
      const formattedFrom = format(range.from, "yyyy-MM-dd");
      const formattedTo = format(range.to, "yyyy-MM-dd");

      const params = new URLSearchParams(searchParams.toString());
      params.set("from", formattedFrom);
      params.set("to", formattedTo);
      router.replace(`?${params.toString()}`);

      onDateRangeApply({
        from: formattedFrom,
        to: formattedTo,
      });

      // small delay for spinner
      setTimeout(() => {
        setIsLoading(false);
        setIsCalendarOpen(false);
      }, 500);
    }
  };

  const formatDateRange = () => {
    if (!range?.from) return "Select dates";
    const fromStr = format(range.from, "MMM d");
    const toStr = range.to ? format(range.to, "MMM d, yyyy") : "";
    return range.to ? `${fromStr} - ${toStr}` : fromStr;
  };

  return (
    <div className="relative w-full">
      <Button
        variant="outline"
        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
        className={`w-full justify-start text-left font-normal h-auto py-2.5 px-3 ${
          range?.from ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        <Calendar className="mr-2 h-4 w-4" />
        <span>{formatDateRange()}</span>
      </Button>

      <AnimatePresence>
        {isCalendarOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1 w-full"
          >
            <Card
              className={`p-3 shadow-lg ${
                isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-100 border-gray-300"
              }`}
            >
              <DayPicker
                mode="range"
                selected={range}
                onSelect={setRange}
                numberOfMonths={1}
                defaultMonth={new Date()}
                fromDate={new Date()}
                toDate={addDays(new Date(), 365)}
                className={`mx-auto ${isDark ? "rdp-dark" : ""}`}
                classNames={{
                  months: "flex flex-col",
                  month: "space-y-2",
                  caption: "flex justify-center relative items-center",
                  caption_label: `text-sm font-medium ${
                    isDark ? "text-white" : "text-gray-900"
                  }`,
                  nav: "flex items-center",
                  nav_button: `h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 ${
                    isDark ? "text-white" : "text-gray-800"
                  }`,
                  nav_button_previous: "absolute left-1",
                  nav_button_next: "absolute right-1",
                  table: "w-full border-collapse space-y-1",
                  head_row: "flex",
                  head_cell: `text-muted-foreground rounded-md w-9 font-normal text-xs ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`,
                  row: "flex w-full mt-2",
                  cell: "h-9 w-9 text-center text-sm relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                  day: `h-9 w-9 p-0 font-normal rounded-md text-white hover:bg-zinc-400`,
                  day_button: `w-full h-full flex items-center justify-center rounded-md transition-colors
                    ${
                      isDark
                        ? "hover:bg-zinc-700 text-white"
                        : "hover:bg-zinc-400 text-gray-900"
                    }`,
                  day_selected: `bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground`,
                  day_today: `${
                    isDark ? "bg-zinc-700 text-white" : "bg-gray-100 text-gray-900"
                  }`,
                  day_outside: "text-muted-foreground opacity-50",
                  day_disabled: "text-muted-foreground opacity-50",
                  day_range_middle: `aria-selected:bg-accent aria-selected:text-accent-foreground ${
                    isDark ? "aria-selected:bg-zinc-700" : "aria-selected:bg-gray-100"
                  }`,
                  day_hidden: "invisible",
                }}
              />

              <div className="flex justify-end gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearDates}
                  className={isDark ? "border-zinc-700 hover:bg-zinc-700" : ""}
                >
                  Clear
                </Button>
                <Button
                  size="sm"
                  onClick={handleApply}
                  disabled={!range?.from || !range?.to || isLoading}
                >
                  {isLoading ? (
                    <div className="h-3 w-3 mr-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Apply"
                  )}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
