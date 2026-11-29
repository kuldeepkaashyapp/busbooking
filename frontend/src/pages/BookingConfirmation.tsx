import { Link, useLocation } from "react-router-dom";
import { busType, dateRange, timeRange } from "../format";
import type { Booking } from "../types";

function BookingConfirmation() {
  const booking = useLocation().state as Booking | null;

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="card text-center">
          <p className="mb-4 text-gray-600">No booking to show.</p>
          <Link to="/" className="btn-dark inline-block">
            Find Your Bus
          </Link>
        </div>
      </div>
    );
  }

  const { bus } = booking;
  const details: [string, string][] = [
    ["Booking ID", booking.bookingId],
    ["Booking Time", new Date(booking.bookingTime).toLocaleString()],
    ["Bus", bus.name],
    ["Type", busType(bus)],
    ["Route", `${bus.departureCity} to ${bus.arrivalCity}`],
    ["Date", dateRange(bus)],
    ["Time", timeRange(bus)],
    ["Seats", booking.seatsBooked.join(", ")],
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="card print:shadow-none">
        <h1 className="mb-6 text-center text-2xl font-bold text-green-600">Booking Confirmed</h1>

        <dl className="space-y-2">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-gray-600">{label}</dt>
              <dd className="break-all text-right font-medium text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mb-2 mt-6 text-lg font-bold text-slate-900">Passenger Details</h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-gray-600">
              <th className="py-2 pr-2 font-medium">Seat</th>
              <th className="py-2 pr-2 font-medium">Name</th>
              <th className="py-2 pr-2 font-medium">Age</th>
              <th className="py-2 font-medium">Gender</th>
            </tr>
          </thead>
          <tbody>
            {booking.passengers.map((passenger, index) => (
              <tr key={booking.seatsBooked[index]} className="border-b border-gray-100">
                <td className="py-2 pr-2">{booking.seatsBooked[index]}</td>
                <td className="break-all py-2 pr-2">{passenger.name}</td>
                <td className="py-2 pr-2">{passenger.age}</td>
                <td className="py-2">{passenger.gender}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="mt-6 text-right text-xl font-bold text-green-600">
          Total Price: ₹ {booking.totalPrice}
        </p>

        <button className="btn-dark mt-6 w-full print:hidden" onClick={() => window.print()}>
          Print / Download Ticket
        </button>
      </div>
    </div>
  );
}

export default BookingConfirmation;
