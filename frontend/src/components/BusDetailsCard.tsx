import { busType, dateRange, timeRange } from "../format";
import type { Bus } from "../types";
import { CalendarIcon, ClockIcon, LocationIcon } from "./Icons";

function BusDetailsCard({ bus }: { bus: Bus }) {
  return (
    <section className="card">
      <h2 className="mb-4 text-xl font-bold text-slate-900">Bus Details</h2>
      <p className="text-lg font-semibold text-slate-900">{bus.name}</p>
      <p className="text-gray-600">{busType(bus)}</p>
      <div className="mt-4 space-y-2 text-gray-700">
        <p className="flex items-center gap-2">
          <LocationIcon className="text-green-600" />
          {bus.departureCity} to {bus.arrivalCity}
        </p>
        <p className="flex items-center gap-2">
          <CalendarIcon className="text-gray-500" />
          {dateRange(bus)}
        </p>
        <p className="flex items-center gap-2">
          <ClockIcon className="text-gray-500" />
          {timeRange(bus)}
        </p>
      </div>
    </section>
  );
}

export default BusDetailsCard;
