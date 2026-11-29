import { Request, Response } from "express";
import Booking from "../models/booking";
import Bus from "../models/bus";
import { getHold, releaseHold, seatsLockedByOthers } from "../utils/seatLocks";
import { isHolderId, isObjectId, isSeatList } from "../utils/validation";

interface Passenger {
  name: string;
  age: number;
  gender: string;
}

const GENDERS = ["Male", "Female", "Other"];

const isPassenger = (value: unknown): value is Passenger => {
  if (typeof value !== "object" || value === null) return false;
  const { name, age, gender } = value as Record<string, unknown>;
  return (
    typeof name === "string" &&
    name.trim().length > 0 &&
    name.length <= 100 &&
    typeof age === "number" &&
    Number.isInteger(age) &&
    age >= 1 &&
    age <= 120 &&
    typeof gender === "string" &&
    GENDERS.includes(gender)
  );
};

// POST /api/bookings  { busId, seatsBooked, passengers, holderId? }
export const createBooking = async (req: Request, res: Response) => {
  try {
    const { busId, seatsBooked, passengers, holderId } = req.body ?? {};

    if (!isObjectId(busId)) {
      res.status(400).json({ message: "Invalid bus id" });
      return;
    }
    if (!isSeatList(seatsBooked) || seatsBooked.length === 0) {
      res.status(400).json({ message: "Select at least one valid seat" });
      return;
    }
    if (!Array.isArray(passengers) || passengers.length !== seatsBooked.length) {
      res.status(400).json({ message: "One passenger is required per seat" });
      return;
    }
    if (!passengers.every(isPassenger)) {
      res.status(400).json({ message: "Each passenger needs a name, age (1-120) and gender" });
      return;
    }
    if (holderId !== undefined && !isHolderId(holderId)) {
      res.status(400).json({ message: "Invalid holderId" });
      return;
    }

    const bus = await Bus.findById(busId).lean();
    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }
    if (!bus.seats.some((seat) => seat.isAvailable)) {
      res.status(409).json({ message: "This bus is fully booked" });
      return;
    }
    const seatNumbers = new Set(bus.seats.map((seat) => seat.seatNumber));
    if (!seatsBooked.every((seat) => seatNumbers.has(seat))) {
      res.status(400).json({ message: "One or more seats do not exist on this bus" });
      return;
    }

    const lockKey = busId.toLowerCase();
    if (holderId) {
      const held = getHold(lockKey, holderId).seats;
      if (!seatsBooked.every((seat) => held.includes(seat))) {
        res.status(409).json({ message: "Your seat reservation has expired. Please select again." });
        return;
      }
    }
    const lockedByOthers = seatsLockedByOthers(lockKey, holderId);
    if (seatsBooked.some((seat) => lockedByOthers.has(seat))) {
      res.status(409).json({ message: "One or more seats are reserved by another user" });
      return;
    }

    // Atomic double-booking check: matches only if every seat is still free,
    // and marks all of them booked in the same operation.
    const update = await Bus.updateOne(
      {
        _id: busId,
        seats: {
          $all: seatsBooked.map((seatNumber) => ({
            $elemMatch: { seatNumber, isAvailable: true },
          })),
        },
      },
      { $set: { "seats.$[seat].isAvailable": false } },
      { arrayFilters: [{ "seat.seatNumber": { $in: seatsBooked } }] }
    );
    if (update.modifiedCount === 0) {
      res.status(409).json({ message: "One or more seats have already been booked" });
      return;
    }

    let booking;
    try {
      booking = await Booking.create({
        busId,
        seatsBooked,
        passengers: passengers.map(({ name, age, gender }) => ({ name: name.trim(), age, gender })),
        totalPrice: (bus.price as number) * seatsBooked.length,
      });
    } catch (err) {
      // The booking could not be stored, so give the seats back.
      await Bus.updateOne(
        { _id: busId },
        { $set: { "seats.$[seat].isAvailable": true } },
        { arrayFilters: [{ "seat.seatNumber": { $in: seatsBooked } }] }
      );
      throw err;
    }

    if (holderId) releaseHold(lockKey, holderId);

    const { seats: _seats, stops: _stops, ...busDetails } = bus;
    res.status(201).json({
      message: "Booking confirmed",
      bookingId: booking._id,
      bus: busDetails,
      seatsBooked: booking.seatsBooked,
      passengers: booking.passengers.map(({ name, age, gender }) => ({ name, age, gender })),
      totalPrice: booking.totalPrice,
      bookingTime: booking.get("booking_time"),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error. Please try again." });
  }
};
