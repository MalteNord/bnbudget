"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DayPicker, DateRange, DayPickerProps, useDayPicker } from "react-day-picker";
import { parseISO, isValid } from "date-fns";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";




export default function DatePicker({
  onDateRangeApply,
}: {
  onDateRangeApply?: (range: { from: string; to: string }) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [range, setRange] = useState<DateRange | undefined>();

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (range?.from) {
      params.set("start", range.from.toISOString().split("T")[0]);
    } else {
      params.delete("start");
    }

    if (range?.to) {
      params.set("end", range.to.toISOString().split("T")[0]);
    } else {
      params.delete("end");
    }

    router.replace(`?${params.toString()}`);
  }, [range, router]);

  // ✅ Load dates from URL on mount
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
    router.replace(`?${params.toString()}`);
    setRange(undefined);
  };

  return (
    <div className="mb-6 text-center mt-8 border border-zinc-500 rounded py-8 w-[300px] mx-auto">
      <label className="block mb-2 font-semibold text-lg">Travel Dates</label>

      <div className="bg-zinc-800 text-white rounded">
        <DayPicker
          mode="range"
          selected={range}
          onSelect={(range) => {
            setRange(range);
            if (range?.from && range?.to) {
              onDateRangeApply?.({
                from: range.from.toISOString().split("T")[0],
                to: range.to.toISOString().split("T")[0],
              });
            }
          }}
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

            Nav: () => {
              const { nextMonth, previousMonth, goToMonth, } = useDayPicker();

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
            },
          } as Partial<DayPickerProps["components"]>}
        />

        {range?.from && (
          <div className="mt-4 flex justify-center gap-4 font-semibold">
            {range?.from && (
              <button
                onClick={clearDates}
                className="flex px-8 py-2 text-sm bg-gray-600 text-white rounded hover:bg-gray-500 transition"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => {
                if (range?.from && range?.to) {
                  onDateRangeApply?.({
                    from: range.from.toISOString().split("T")[0],
                    to: range.to.toISOString().split("T")[0],
                  });
                }
              }}
              className="flex px-8 py-2 text-sm bg-white text-black rounded hover:bg-gray-400 transition"
            >
              Apply
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
