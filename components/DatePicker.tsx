"use client";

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


  // Initialize from URL
  useEffect(() => {
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    if (start) {
      const parsedStart = parseISO(start);
      const parsedEnd = end ? parseISO(end) : undefined;

      if (isValid(parsedStart)) {
        console.log("[Init] Range set from URL:", parsedStart, parsedEnd);
        setRange({
          from: parsedStart,
          to: parsedEnd && isValid(parsedEnd) ? parsedEnd : undefined,
        });
      }
    }
  }, []);

  const clearDates = () => {
    console.log("[Clear] Clearing dates");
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
      console.log("[Apply] Applied date range:", formattedFrom, formattedTo);

      const params = new URLSearchParams(searchParams.toString());
      params.set("start", formattedFrom);
      params.set("end", formattedTo);
      router.replace(`?${params.toString()}`);

      onDateRangeApply?.({
        from: formattedFrom,
        to: formattedTo,
      });

      // Simulate delay or wait for actual side effects to complete
      setTimeout(() => {
        setIsLoading(false);
      }, 1000);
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
          className="p-1 rounded hover:bg-zinc-700 text-white"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => nextMonth && goToMonth(nextMonth)}
          aria-label="Go to next month"
          className="p-1 rounded hover:bg-zinc-700 text-white"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>
    );
  }, []);

  return (
    <div className="mb-6 text-center mt-8 border border-zinc-500 rounded py-8 w-[300px] mx-auto">
      <label className="block mb-2 font-semibold text-lg">Travel Dates</label>

      <div className="bg-zinc-800 text-white rounded">
        <DayPicker
          mode="range"
          selected={range}
          onSelect={setRange}
          numberOfMonths={1}
          className="bg-zinc-800 text-white rounded-xl p-2 rdp"
          classNames={{
            caption: "flex justify-center items-center px-4 mb-2",
            caption_label: "text-white font-semibold text-center",
            nav: "flex items-center gap-2",
            nav_button: "text-white p-1 rounded hover:bg-zinc-700",
            head_row: "text-zinc-400",
            head_cell: "text-sm font-medium text-center",
            day: "w-10 h-10 text-sm rounded text-center hover:bg-zinc-700 transition",
          }}
          modifiersClassNames={{
            selected: "bg-zinc-900 text-zinc-100",
            range_middle: "bg-zinc-700",
            today: "text-gray-500 font-bold",
          }}
          styles={{
            day: { borderRadius: 4 },
          }}
          components={{
            Nav: CustomNav,
          } as Partial<DayPickerProps["components"]>}
        />

        {range?.from && (
          <div className="mt-4 flex justify-center gap-4 font-semibold">
            <button
              onClick={clearDates}
              className="flex px-8 py-2 text-sm bg-gray-600 text-white rounded hover:bg-gray-500 transition"
            >
              Clear
            </button>
            <button
              onClick={handleApply}
              disabled={isLoading}
              className={`flex items-center justify-center gap-2 px-8 py-2 text-sm rounded transition ${isLoading
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-white text-black hover:bg-gray-400"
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
