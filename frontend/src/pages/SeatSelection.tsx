import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createBooking, errorMessage, fetchBus, isConflict, lockSeats } from "../api";
import BookingForm from "../components/BookingForm";
import BusDetailsCard from "../components/BusDetailsCard";
import { formatTimer } from "../format";
import type { BusDetails, Hold, Passenger, Seat } from "../types";

const sortSeats = (seats: number[]) => [...seats].sort((a, b) => a - b);

const seatColor = (isSelected: boolean, isAvailable: boolean) => {
  if (isSelected) return "bg-slate-900 text-white ring-2 ring-slate-900 ring-offset-2";
  if (isAvailable) return "bg-teal-400 text-white hover:bg-teal-500";
  return "cursor-not-allowed bg-gray-200 text-gray-400";
};

function SeatSelection() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  const [bus, setBus] = useState<BusDetails | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [locking, setLocking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");

  const applyHold = useCallback((hold: Hold) => {
    setSelected(sortSeats(hold.seats));
    setRemainingMs(hold.remainingMs);
    setDeadline(hold.seats.length > 0 ? Date.now() + hold.remainingMs : null);
  }, []);

  /** Loads the latest seat layout, restoring any seats this tab still holds. */
  const refresh = useCallback(async () => {
    const latest = await fetchBus(id);
    setBus(latest);
    applyHold(latest.hold);
  }, [id, applyHold]);

  useEffect(() => {
    let ignore = false;
    fetchBus(id)
      .then((latest) => {
        if (ignore) return;
        setBus(latest);
        applyHold(latest.hold);
      })
      .catch((err) => !ignore && setLoadError(errorMessage(err)));
    return () => {
      ignore = true;
    };
  }, [id, applyHold]);

  // Reservation timer. It waits for an in-flight request before expiring.
  useEffect(() => {
    if (deadline === null || submitting || locking) return;
    const tick = () => {
      const left = deadline - Date.now();
      setRemainingMs(left);
      if (left > 0) return;
      setDeadline(null);
      setSelected([]);
      setShowForm(false);
      setMessage("Your seat reservation expired. Please select your seats again.");
      refresh().catch((err) => setMessage(errorMessage(err)));
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [deadline, submitting, locking, refresh]);

  const toggleSeat = async (seat: Seat) => {
    if (locking) return;
    const seats = selected.includes(seat.seatNumber)
      ? selected.filter((number) => number !== seat.seatNumber)
      : [...selected, seat.seatNumber];
    setLocking(true);
    setMessage("");
    try {
      applyHold(await lockSeats(id, seats));
    } catch (err) {
      setMessage(errorMessage(err));
      if (isConflict(err)) await refresh().catch(() => undefined);
    } finally {
      setLocking(false);
    }
  };

  const confirmBooking = async (passengers: Passenger[]) => {
    setSubmitting(true);
    setMessage("");
    try {
      const booking = await createBooking(id, selected, passengers);
      navigate("/confirmation", { state: booking, replace: true });
    } catch (err) {
      setMessage(errorMessage(err));
      if (isConflict(err)) {
        setShowForm(false);
        await refresh().catch(() => undefined);
      }
      setSubmitting(false);
    }
  };

  if (!bus) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className={`card ${loadError ? "text-red-600" : "text-gray-600"}`} role="status">
          {loadError || "Loading bus..."}
        </p>
      </div>
    );
  }

  const isFull = selected.length === 0 && !bus.seats.some((seat) => seat.isAvailable);
  const rows = Array.from(new Set(bus.seats.map((seat) => seat.row))).sort((a, b) => a - b);

  const renderSeat = (seat: Seat) => {
    const isSelected = selected.includes(seat.seatNumber);
    const state = isSelected ? "selected" : seat.isAvailable ? "available" : "booked";
    return (
      <button
        key={seat.seatNumber}
        type="button"
        disabled={!seat.isAvailable && !isSelected}
        aria-pressed={isSelected}
        aria-label={`Seat ${seat.seatNumber}, ${state}`}
        onClick={() => toggleSeat(seat)}
        className={`h-11 w-11 rounded-lg text-sm font-semibold transition ${seatColor(isSelected, seat.isAvailable)}`}
      >
        {seat.seatNumber}
      </button>
    );
  };

  const timer = selected.length > 0 && (
    <p className="font-semibold text-red-600">
      Seats reserved for: <span className="tabular-nums">{formatTimer(remainingMs)}</span>
    </p>
  );

  const alert = message && (
    <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-red-700" role="alert">
      {message}
    </p>
  );

  if (showForm && selected.length > 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-slate-900">Payment and Booking Confirmation</h1>
          {timer}
        </div>
        {alert}
        <BookingForm
          bus={bus}
          seats={selected}
          submitting={submitting}
          onConfirm={confirmBooking}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {alert}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <BusDetailsCard bus={bus} />

        <section className="card lg:col-span-2">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Select Your Seats</h2>
          {isFull && <p className="mb-4 text-red-600">This bus is fully booked.</p>}

          <div className="mb-6 flex flex-wrap gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 rounded bg-teal-400" /> Available
            </span>
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 rounded bg-gray-200" /> Booked
            </span>
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 rounded bg-slate-900" /> Selected
            </span>
          </div>

          <div className="space-y-3">
            {rows.map((row) => {
              const seats = bus.seats
                .filter((seat) => seat.row === row)
                .sort((a, b) => a.column - b.column);
              return (
                <div key={row} className="flex justify-center gap-10">
                  <div className="flex gap-3">
                    {seats.filter((seat) => seat.column <= 2).map(renderSeat)}
                  </div>
                  <div className="flex gap-3">
                    {seats.filter((seat) => seat.column > 2).map(renderSeat)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
            <p className="text-gray-700">
              Selected Seats:{" "}
              <span className="font-semibold text-green-600">
                {selected.length > 0 ? selected.join(", ") : "None"}
              </span>
            </p>
            <p className="text-gray-700">
              Total Price:{" "}
              <span className="font-semibold text-green-600">₹ {bus.price * selected.length}</span>
            </p>
            {timer}
            <button
              type="button"
              className="btn-dark w-full"
              disabled={selected.length === 0 || locking}
              onClick={() => {
                setMessage("");
                setShowForm(true);
              }}
            >
              Proceed to Booking
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SeatSelection;
