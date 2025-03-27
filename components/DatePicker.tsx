"use client";

import { useState } from "react";
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { format } from "date-fns";

export default function DatePicker() {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>();

  const toggleOpen = () => setOpen((prev) => !prev);

  const formatted =
    range?.from && range?.to
      ? `${format(range.from, "PPP")} → ${format(range.to, "PPP")}`
      : range?.from
      ? `${format(range.from, "PPP")} → ...`
      : "Pick your dates";

  return (
    <div className="mb-6 text-center">
      <label className="block mb-2 font-semibold">Travel Dates</label>

      <button
        onClick={toggleOpen}
        className="px-4 py-2 border rounded bg-white text-black hover:bg-gray-100"
      >
        {formatted}
      </button>

      {open && (
        <div className="mt-4 border rounded shadow-md bg-white p-4 z-10">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={setRange}
            numberOfMonths={2}
            styles={{
              caption: { color: "#000" },
            }}
          />
          <button
            onClick={() => setOpen(false)}
            className="mt-4 px-4 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}
