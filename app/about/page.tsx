import TransitionWrapper from "@/components/TransitionWrapper";

export default function About() {
    return (
      <TransitionWrapper>
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold mb-6">About</h1>
  
        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-2">✈️ What is BnBudget?</h2>
          <p className="text-lg">
            BnBudget is your smart travel companion — a web app designed to help you find the most
            budget-friendly travel experiences, combining <strong>cheap flights and hotel bookings</strong> in one place.
          </p>
          <p className="text-lg mt-4">
            Instead of opening multiple tabs and comparing sites, BnBudget visualizes your travel options on a dynamic map,
            similar to Google Flights but focused on <strong>total travel + stay cost</strong>.
          </p>
        </section>
  
        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-2">🛠 How It Works</h2>
          <ol className="text-lg space-y-4 list-decimal list-inside">
            <li>
              <strong>Pick Your Dates:</strong> Use the datepicker to choose your travel dates — both departure and return.
            </li>
            <li>
              <strong>Choose Your Departure Location:</strong> Set where you’ll fly from and hit <em>Apply</em>.
            </li>
            <li>
              <strong>Watch the Map:</strong> Destination markers will appear showing the total price: roundtrip flight + hotel.
            </li>
            <li>
              <strong>Click a Marker:</strong> Get detailed info with flight and hotel breakdowns in a popup.
            </li>
          </ol>
        </section>
  
        <section>
          <h2 className="text-2xl font-semibold mb-2">💡 Why I Built This</h2>
          <p className="text-lg">
            As a traveler, I found it frustrating jumping between booking sites. I just wanted one clean view
            of where I could afford to go. So I built BnBudget — to help others travel more, stress less, and enjoy
            the journey from the start.
          </p>
        </section>
      </main>
      </TransitionWrapper>
    );
  }
  