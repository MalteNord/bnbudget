'use client';

import { useEffect, useState } from "react";

export default function ExampleFlightFetcher() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getFlights = async () => {
      setLoading(true);
      const res = await fetch("/api/flights");
      const result = await res.json();
      setData(result);
      setLoading(false);
    };

    getFlights();
  }, []);

  return (
    <div className="p-4">
      {loading && <p>Loading...</p>}
      {data && (
        <pre className="text-xs whitespace-pre-wrap">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}
