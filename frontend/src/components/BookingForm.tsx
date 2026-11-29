import { FormEvent, useState } from "react";
import type { Bus, Gender, Passenger } from "../types";
import BusDetailsCard from "./BusDetailsCard";

const GENDERS: Gender[] = ["Male", "Female", "Other"];

interface PassengerInput {
  name: string;
  age: string;
  gender: Gender | "";
}

interface Props {
  bus: Bus;
  seats: number[];
  submitting: boolean;
  onConfirm: (passengers: Passenger[]) => void;
}

function BookingForm({ bus, seats, submitting, onConfirm }: Props) {
  const [inputs, setInputs] = useState<PassengerInput[]>(() =>
    seats.map(() => ({ name: "", age: "", gender: "" }))
  );

  const update = (index: number, changes: Partial<PassengerInput>) =>
    setInputs((current) =>
      current.map((input, i) => (i === index ? { ...input, ...changes } : input))
    );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm(
      inputs.map(({ name, age, gender }) => ({
        name: name.trim(),
        age: Number(age),
        gender: gender as Gender,
      }))
    );
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="card lg:col-span-2">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Passenger Details</h2>
        {inputs.map((input, index) => (
          <fieldset key={seats[index]} className="mb-6 rounded-lg border border-gray-200 p-4">
            <legend className="px-2 font-semibold text-slate-900">Passenger {index + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700">
                Name
                <input
                  className="input mt-1"
                  value={input.name}
                  onChange={(e) => update(index, { name: e.target.value })}
                  pattern=".*\S.*"
                  title="Enter the passenger's name"
                  maxLength={100}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-gray-700">
                Age
                <input
                  type="number"
                  className="input mt-1"
                  value={input.age}
                  onChange={(e) => update(index, { age: e.target.value })}
                  min={1}
                  max={120}
                  step={1}
                  required
                />
              </label>
            </div>
            <div className="mt-4 text-sm">
              <span className="font-medium text-gray-700">Gender</span>
              <div className="mt-1 flex flex-wrap gap-4">
                {GENDERS.map((gender) => (
                  <label key={gender} className="flex items-center gap-2 text-gray-700">
                    <input
                      type="radio"
                      name={`gender-${index}`}
                      className="accent-slate-900"
                      checked={input.gender === gender}
                      onChange={() => update(index, { gender })}
                      required
                    />
                    {gender}
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        ))}
        <button type="submit" className="btn-dark w-full" disabled={submitting}>
          {submitting ? "Confirming..." : "Confirm Booking"}
        </button>
      </form>

      <div className="space-y-6">
        <BusDetailsCard bus={bus} />
        <section className="card">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Booking Summary</h2>
          <p className="text-gray-700">
            Selected Seats:{" "}
            <span className="font-semibold text-green-600">{seats.join(", ")}</span>
          </p>
          <p className="mt-3 text-2xl font-bold text-green-600">
            Total Price: ₹ {bus.price * seats.length}
          </p>
        </section>
      </div>
    </div>
  );
}

export default BookingForm;
