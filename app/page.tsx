import DatePicker from "@/components/DatePicker";
import GetFlights from "@/components/GetFlights";
import MapWrapper from "@/components/MapWrapper";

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
          <MapWrapper />
        </div>
        <GetFlights />
      </div>
    </>
  );
}
