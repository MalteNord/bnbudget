import DatePicker from "@/components/DatePicker";
import Map from "@/components/Map";

export default function Home() {
  return (
    <>
      <div className="text-center">
        <h1 className="font-semibold text-xl">Find your destination</h1>
      </div>
      <div className="mt-12">
        <div className="flex justify-center">
          <DatePicker />
        </div>
        <div className="flex justify-center">
          <Map />
        </div>

      </div>
    </>
  );
}
