import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { errorMessage, fetchBuses } from "../api";
import { timeRange } from "../format";
import type { Bus, SeatType } from "../types";

const SEAT_TYPES: SeatType[] = ["normal", "semi-sleeper", "sleeper"];
const AC_TYPES = ["AC", "NON-AC"];
const TIME_SLOTS = ["Morning", "Afternoon", "Evening", "Night"];

// Night is 12-6 AM, so late-evening departures (10 PM) count as Evening.
const timeSlot = (departureTime: string) => {
  const hour = new Date(departureTime).getHours();
  if (hour < 6) return "Night";
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
};

const BADGE_COLORS: Record<SeatType, string> = {
  normal: "bg-blue-100 text-blue-700",
  "semi-sleeper": "bg-amber-100 text-amber-700",
  sleeper: "bg-purple-100 text-purple-700",
};

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

interface FilterGroupProps {
  title: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

function FilterGroup({ title, options, selected, onChange }: FilterGroupProps) {
  return (
    <fieldset className="mb-4">
      <legend className="mb-2 font-semibold text-gray-700">{title}</legend>
      {options.map((option) => (
        <label key={option} className="mb-1 flex items-center gap-2 text-gray-600">
          <input
            type="checkbox"
            className="accent-slate-900"
            checked={selected.includes(option)}
            onChange={() => onChange(toggle(selected, option))}
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

function BusList() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const departureCity = params.get("departureCity") ?? "";
  const arrivalCity = params.get("arrivalCity") ?? "";
  const date = params.get("date") ?? "";

  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seatTypes, setSeatTypes] = useState<string[]>(SEAT_TYPES);
  const [acTypes, setAcTypes] = useState<string[]>(AC_TYPES);
  const [slots, setSlots] = useState<string[]>(TIME_SLOTS.filter((slot) => slot !== "Night"));

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    fetchBuses(departureCity, arrivalCity, date)
      .then((result) => !ignore && setBuses(result))
      .catch((err) => !ignore && setError(errorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [departureCity, arrivalCity, date]);

  const visibleBuses = buses.filter(
    (bus) =>
      seatTypes.includes(bus.seatType) &&
      acTypes.includes(bus.isAC ? "AC" : "NON-AC") &&
      slots.includes(timeSlot(bus.departureTime))
  );

  let status = "";
  if (loading) status = "Loading buses...";
  else if (error) status = error;
  else if (buses.length === 0) status = "No buses found for this search.";
  else if (visibleBuses.length === 0) status = "No buses match the selected filters.";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Available Buses</h1>
      <div className="grid items-start gap-6 md:grid-cols-[220px_1fr]">
        <aside className="card">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Filters</h2>
          <FilterGroup
            title="Seat Type"
            options={SEAT_TYPES}
            selected={seatTypes}
            onChange={setSeatTypes}
          />
          <FilterGroup
            title="AC Type"
            options={AC_TYPES}
            selected={acTypes}
            onChange={setAcTypes}
          />
          <FilterGroup
            title="Departure Time"
            options={TIME_SLOTS}
            selected={slots}
            onChange={setSlots}
          />
        </aside>

        <div className="space-y-4">
          {status ? (
            <p className={`card ${error ? "text-red-600" : "text-gray-600"}`} role="status">
              {status}
            </p>
          ) : (
            visibleBuses.map((bus) => (
              <article
                key={bus._id}
                className="card flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{bus.name}</h3>
                  <p className="text-gray-600">
                    {bus.departureCity} to {bus.arrivalCity}
                  </p>
                  <p className="text-gray-600">{timeRange(bus)}</p>
                  <span
                    className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_COLORS[bus.seatType]}`}
                  >
                    {bus.seatType}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <p className="text-xl font-bold text-green-600">₹{bus.price}</p>
                  <button className="btn-dark" onClick={() => navigate(`/bus/${bus._id}`)}>
                    Book Now
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default BusList;
