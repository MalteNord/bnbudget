export async function getAmadeusAccessToken(): Promise<string> {
    const res = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: process.env.AMADEUS_API_KEY!,
        client_secret: process.env.AMADEUS_API_SECRET!,
      }),
      cache: "no-store",
    });
  
    if (!res.ok) {
      const errorText = await res.text();
      console.error("Amadeus token error:", errorText);
      throw new Error("Failed to get Amadeus access token");
    }
  
    const data = await res.json();
    return data.access_token;
  }
  