import { Request, Response } from "express";
import Bus from "../models/bus";
import { getHold, seatsLockedByOthers, setHold } from "../utils/seatLocks";
import { escapeRegex, isDateString, isHolderId, isObjectId, isSeatList } from "../utils/validation";

const serverError = (res: Response, err: unknown) => {
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
};

// GET /api/buses?departureCity=&arrivalCity=&date=
export const getBuses = async (req: Request, res: Response) => {
  try {
    const filter: Record<string, RegExp> = {};

    for (const field of ["departureCity", "arrivalCity"] as const) {
      const value = req.query[field];
      if (value === undefined || value === "") continue;
      if (typeof value !== "string" || value.length > 100) {
        res.status(400).json({ message: `Invalid ${field}` });
        return;
      }
      if (value.trim()) filter[field] = new RegExp(`^${escapeRegex(value.trim())}$`, "i");
    }

    const { date } = req.query;
    if (date !== undefined && date !== "") {
      if (typeof date !== "string" || !isDateString(date)) {
        res.status(400).json({ message: "Invalid date. Use YYYY-MM-DD" });
        return;
      }
      filter.departureTime = new RegExp(`^${date}`);
    }

    const buses = await Bus.find(filter).select("-seats -stops");
    res.json(buses);
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/buses/:id?holderId=
export const getBusById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { holderId } = req.query;
    if (!isObjectId(id)) {
      res.status(400).json({ message: "Invalid bus id" });
      return;
    }
    if (holderId !== undefined && !isHolderId(holderId)) {
      res.status(400).json({ message: "Invalid holderId" });
      return;
    }

    const bus = await Bus.findById(id).lean();
    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    // Seats another user is holding are shown as unavailable.
    const busId = id.toLowerCase();
    const locked = seatsLockedByOthers(busId, holderId);
    const seats = bus.seats.map((seat) => ({
      ...seat,
      isAvailable: Boolean(seat.isAvailable) && !locked.has(seat.seatNumber as number),
    }));
    const hold = holderId ? getHold(busId, holderId) : { seats: [], remainingMs: 0 };
    res.json({ ...bus, seats, hold });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/buses/:id/lock  { holderId, seats }  (an empty list releases the lock)
export const lockSeats = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { holderId, seats } = req.body ?? {};
    if (!isObjectId(id)) {
      res.status(400).json({ message: "Invalid bus id" });
      return;
    }
    if (!isHolderId(holderId) || !isSeatList(seats)) {
      res.status(400).json({ message: "holderId and a list of seat numbers are required" });
      return;
    }

    const bus = await Bus.findById(id).lean();
    if (!bus) {
      res.status(404).json({ message: "Bus not found" });
      return;
    }

    const available = new Set(
      bus.seats.filter((seat) => seat.isAvailable).map((seat) => seat.seatNumber as number)
    );
    if (available.size === 0 && seats.length > 0) {
      res.status(409).json({ message: "This bus is fully booked" });
      return;
    }
    const busId = id.toLowerCase();
    const unavailable = seats.filter((seat) => !available.has(seat));
    const conflicts = unavailable.length > 0 ? unavailable : setHold(busId, holderId, seats);
    if (conflicts.length > 0) {
      res.status(409).json({ message: `Seat(s) ${conflicts.join(", ")} not available` });
      return;
    }

    res.json(getHold(busId, holderId));
  } catch (err) {
    serverError(res, err);
  }
};
