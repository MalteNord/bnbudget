"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { parseISO, isValid, format, addDays, isBefore, startOfDay, getDay, getDaysInMonth, startOfMonth, endOfMonth, isSameDay, isWithinInterval, addMonths, subMonths } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

// Define our own DateRange type since we're removing react-day-picker
type DateRange = {
  from?: Date;
  to?: Date;
};

// Utility functions for calendar logic
const getDaysInMonthArray = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = startOfMonth(date);
  const lastDay = endOfMonth(date);
  const daysInMonth = getDaysInMonth(date);
  const startingDayOfWeek = getDay(firstDay);

  const days: (Date | null)[] = [];

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }

  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }

  return days;
};

const isDayInRange = (day: Date, range: DateRange): boolean => {
  if (!range.from || !range.to) return false;
  return isWithinInterval(day, { start: range.from, end: range.to });
};

const isDayRangeStart = (day: Date, range: DateRange): boolean => {
  return range.from ? isSameDay(day, range.from) : false;
};

const isDayRangeEnd = (day: Date, range: DateRange): boolean => {
  return range.to ? isSameDay(day, range.to) : false;
};

const isDaySelected = (day: Date, range: DateRange): boolean => {
  return isDayRangeStart(day, range) || isDayRangeEnd(day, range);
};

const isPastDate = (day: Date): boolean => {
  return isBefore(day, startOfDay(new Date()));
};

export default function DatePicker({
  onDateRangeApply,
}: {
  onDateRangeApply: (range: { from: string; to: string }) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [range, setRange] = useState<DateRange>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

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
    setRange({});
    setIsCalendarOpen(false);
  };

  const handleApply = () => {
    if (range.from && range.to) {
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
    if (!range.from) return "Select dates";
    const fromStr = format(range.from, "MMM d");
    const toStr = range.to ? format(range.to, "MMM d, yyyy") : "";
    return range.to ? `${fromStr} - ${toStr}` : fromStr;
  };

  const handleDayClick = (day: Date) => {
    if (isPastDate(day)) return;

    if (!range.from || (range.from && range.to)) {
      // Start new selection
      setRange({ from: day, to: undefined });
    } else if (range.from && !range.to) {
      // Complete the range
      if (isBefore(day, range.from)) {
        setRange({ from: day, to: range.from });
      } else {
        setRange({ from: range.from, to: day });
      }
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev =>
      direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1)
    );
  };

  const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const daysArray = getDaysInMonthArray(currentMonth);

  return (
    <div className="relative w-full">
      <Button
        variant="outline"
        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
        className={`w-full justify-start text-left font-normal h-auto py-2.5 px-3 ${range.from ? "text-foreground" : "text-muted-foreground"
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
              className={`p-3 shadow-lg ${isDark ? "bg-zinc-800 border-zinc-700" : "bg-gray-100 border-gray-300"
                }`}
            >
              {/* Calendar Header */}
              <div className="flex justify-between items-center mb-4">
                <button
                  onClick={() => navigateMonth('prev')}
                  className={`h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 flex items-center justify-center rounded-md transition-colors ${isDark ? "text-white hover:bg-zinc-700" : "text-gray-800 hover:bg-gray-200"
                    }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <h2 className={`text-sm font-medium ${isDark ? "text-white" : "text-gray-900"
                  }`}>
                  {format(currentMonth, "MMMM yyyy")}
                </h2>

                <button
                  onClick={() => navigateMonth('next')}
                  className={`h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100 flex items-center justify-center rounded-md transition-colors ${isDark ? "text-white hover:bg-zinc-700" : "text-gray-800 hover:bg-gray-200"
                    }`}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Days of Week Header */}
              <div className="grid grid-cols-7 mb-2">
                {daysOfWeek.map((day) => (
                  <div
                    key={day}
                    className={`text-center text-xs font-normal py-2 ${isDark ? "text-gray-400" : "text-gray-500"
                      }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {daysArray.map((day, index) => {
                  if (!day) {
                    return <div key={index} className="h-9 w-9" />;
                  }

                  const isDisabled = isPastDate(day);
                  const isSelected = isDaySelected(day, range);
                  const isInRange = isDayInRange(day, range);
                  const isRangeStart = isDayRangeStart(day, range);
                  const isRangeEnd = isDayRangeEnd(day, range);
                  const isToday = isSameDay(day, new Date());

                  let dayClasses = `h-9 w-9 flex items-center justify-center text-sm font-normal rounded-md transition-colors cursor-pointer`;

                  if (isDisabled) {
                    dayClasses += ` ${isDark
                        ? "bg-red-900/20 text-red-400 opacity-60 cursor-not-allowed border border-red-500/30 pointer-events-none"
                        : "bg-red-100 text-red-600 opacity-60 cursor-not-allowed border border-red-300 pointer-events-none"
                      }`;
                  } else if (isSelected) {
                    dayClasses += " bg-blue-600 text-white hover:bg-blue-700 font-semibold";
                  } else if (isInRange) {
                    dayClasses += ` ${isDark ? "bg-blue-800 text-blue-100" : "bg-blue-200 text-blue-900"
                      }`;
                  } else if (isToday) {
                    dayClasses += ` ${isDark
                        ? "bg-zinc-700 text-white ring-2 ring-blue-500"
                        : "bg-blue-100 text-blue-900 ring-2 ring-blue-500"
                      }`;
                  } else {
                    dayClasses += ` ${isDark
                        ? "hover:bg-zinc-700 text-white"
                        : "hover:bg-zinc-400 text-gray-900"
                      }`;
                  }

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => handleDayClick(day)}
                      className={dayClasses}
                      disabled={isDisabled}
                    >
                      {format(day, "d")}
                    </button>
                  );
                })}
              </div>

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
                  disabled={!range.from || !range.to || isLoading}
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
