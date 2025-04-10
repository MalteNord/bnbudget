'use client';

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  DayPicker,
  DateRange,
  DayPickerProps,
  useDayPicker,
} from "react-day-picker";
import { parseISO, isValid, format } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import React from "react";
import { useTheme } from "@/components/ThemeContext";

export default function DatePicker({
  onDateRangeApply,
  onClearAirport,
}: {
  onDateRangeApply?: (range: { from: string | null; to: string | null }) => void;
  onClearAirport?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [range, setRange] = useState<DateRange | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Initialize from URL
  useEffect(() => {
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (start) {
      const parsedStart = parseISO(start);
      const parsedEnd = end ? parseISO(end) : undefined;

      if (isValid(parsedStart)) {
        setRange({
          from: parsedStart,
          to: parsedEnd && isValid(parsedEnd) ? parsedEnd : undefined,
        });
      }
    }
  }, []);

  const clearDates = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("start");
    params.delete("end");
    params.delete("origin");
    router.replace(`?${params.toString()}`);
    setRange(undefined);
    onDateRangeApply?.({ from: null, to: null });
    onClearAirport?.();
  };

  const handleApply = () => {
    if (range?.from && range?.to) {
      setIsLoading(true);
      const formattedFrom = format(range.from, "yyyy-MM-dd");
      const formattedTo = format(range.to, "yyyy-MM-dd");

      const params = new URLSearchParams(searchParams.toString());
      params.set("start", formattedFrom);
      params.set("end", formattedTo);
      router.replace(`?${params.toString()}`);

      onDateRangeApply?.({
        from: formattedFrom,
        to: formattedTo,
      });

      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  const CustomNav = useCallback(() => {
    const { nextMonth, previousMonth, goToMonth } = useDayPicker();

    return (
      <div className="flex justify-center gap-58 w-full px-2">
        <button
          type="button"
          onClick={() => previousMonth && goToMonth(previousMonth)}
          aria-label="Go to previous month"
          className={`p-1 rounded ${isDark ? 'text-white hover:bg-zinc-700' : 'text-black hover:bg-gray-100'}`}
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => nextMonth && goToMonth(nextMonth)}
          aria-label="Go to next month"
          className={`p-1 rounded ${isDark ? 'text-white hover:bg-zinc-700' : 'text-black hover:bg-gray-100'}`}
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>
    );
  }, [isDark]);

  return (
    <div className="mb-6 text-center mt-8 border border-zinc-500 rounded py-8 w-[300px] mx-auto">
      <label className={`mb-2 font-semibold text-lg ${isDark ? 'text-white' : 'text-black'}`}>
        Travel Dates
      </label>


      <div className={`${isDark ? 'text-white' : ' text-black'} rounded`}>
        <DayPicker
          mode="range"
          selected={range}
          onSelect={setRange}
          numberOfMonths={1}
          className={`p-2 rdp ${isDark ? 'text-white' : 'text-black'}`}
          classNames={{
            caption: "flex justify-center items-center px-4 mb-2",
            caption_label: isDark
              ? "text-white font-semibold text-center"
              : "text-black font-semibold text-center",
            nav: "flex items-center gap-2",
            nav_button: `${isDark ? 'text-white hover:bg-zinc-700' : 'text-black hover:bg-gray-100'} p-1 rounded`,
            head_row: isDark ? "text-zinc-400" : "text-gray-500",
            head_cell: "text-sm font-medium text-center",
            day: `w-10 h-10 text-sm rounded text-center transition ${isDark ? 'hover:bg-zinc-700' : 'hover:bg-gray-400'}`,
          }}
          modifiersClassNames={{
            selected: isDark ? "bg-zinc-900 text-zinc-100" : "bg-gray-500 text-white",
            range_middle: isDark ? "bg-zinc-700" : "bg-gray-500",
            today: isDark ? "text-gray-500 font-bold" : "text-black font-bold",
          }}
          styles={{
            day: { borderRadius: 4 },
          }}
          components={{
            Nav: CustomNav,
          } as Partial<DayPickerProps["components"]>}
        />

        {range?.from && (
          <div className='flex justify-center gap-4 font-semibold'>
            <button
              onClick={clearDates}
              className={`flex px-8 py-2 text-sm rounded transition ${isDark
                ? 'bg-gray-600 text-white hover:bg-gray-500'
                : 'bg-gray-400 text-black hover:bg-gray-500'}`}
            >
              Clear
            </button>
            <button
              onClick={handleApply}
              disabled={isLoading}
              className={`flex items-center justify-center gap-2 px-8 py-2 text-sm rounded transition ${isLoading
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : isDark
                    ? "bg-white text-black hover:bg-gray-300"
                    : "bg-black text-white hover:bg-gray-800"
                }`}
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  Applying...
                </>
              ) : (
                "Apply"
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
