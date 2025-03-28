"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format, parseISO, isValid } from "date-fns";

export default function DatePicker({
  onDateRangeApply,
}: {
  onDateRangeApply?: (range: { from: string; to: string }) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();

  const toggleOpen = () => setOpen((prev) => !prev);

  const formatted =
    range?.from && range?.to
      ? `${format(range.from, "PPP")} → ${format(range.to, "PPP")}`
      : range?.from
        ? `${format(range.from, "PPP")} → ...`
        : "Pick your dates";

  // ✅ Update URL when dates change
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

  // ✅ Clear selected dates
  const clearDates = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("start");
    params.delete("end");
    router.replace(`?${params.toString()}`);
    setRange(undefined);
  };

  return (
    <div className="mb-6 text-center relative">
      <label className="block mb-2 font-semibold text-gray-700 text-lg">
        Travel Dates
      </label>

      <button
        onClick={toggleOpen}
        className="px-5 py-2 border border-gray-300 rounded-xl bg-white text-black hover:bg-gray-100 transition-all shadow-sm"
      >
        {formatted}
      </button>

      <div
        className={`absolute left-1/2 transform -translate-x-1/2 mt-2 w-fit transition-all duration-300 ease-in-out 
          ${open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"} 
          z-[1000]`}
      >
        <div className="border rounded-2xl shadow-xl bg-white p-5 z-50 w-[320px]">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={setRange}
            numberOfMonths={1}
            styles={{
              caption: { color: "#000" },
            }}
          />
          <div className="mt-4 flex justify-between gap-2">
            <button
              onClick={() => {
                if (range?.from && range?.to) {
                  onDateRangeApply?.({
                    from: range.from.toISOString().split("T")[0],
                    to: range.to.toISOString().split("T")[0],
                  });
                  setOpen(false);
                }
              }}
              className="flex-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Done
            </button>

            {range?.from && (
              <button
                onClick={clearDates}
                className="flex-1 px-4 py-2 text-sm bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
