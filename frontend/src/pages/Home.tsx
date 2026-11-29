import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarIcon, LocationIcon } from "../components/Icons";

const iconClass = "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400";

function Home() {
  const navigate = useNavigate();
  const [departureCity, setDepartureCity] = useState("");
  const [arrivalCity, setArrivalCity] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams({
      departureCity: departureCity.trim(),
      arrivalCity: arrivalCity.trim(),
      date,
    });
    navigate(`/buses?${params}`);
  };

  return (
    <div className="flex justify-center px-4 py-12 sm:py-20">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">Find Your Bus</h1>

        <label htmlFor="departureCity" className="mb-1 block text-sm font-medium text-gray-700">
          Departure City
        </label>
        <div className="relative mb-4">
          <LocationIcon className={iconClass} />
          <input
            id="departureCity"
            className="input pl-10"
            placeholder="Enter departure city"
            value={departureCity}
            onChange={(e) => setDepartureCity(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <label htmlFor="arrivalCity" className="mb-1 block text-sm font-medium text-gray-700">
          Arrival City
        </label>
        <div className="relative mb-4">
          <LocationIcon className={iconClass} />
          <input
            id="arrivalCity"
            className="input pl-10"
            placeholder="Enter arrival city"
            value={arrivalCity}
            onChange={(e) => setArrivalCity(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <label htmlFor="date" className="mb-1 block text-sm font-medium text-gray-700">
          Date of Travel
        </label>
        <div className="relative mb-6">
          <CalendarIcon className={iconClass} />
          <input
            id="date"
            type="date"
            className="input pl-10"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max="9999-12-31"
            required
          />
        </div>

        <button type="submit" className="btn-dark w-full">
          Search Buses
        </button>
      </form>
    </div>
  );
}

export default Home;
