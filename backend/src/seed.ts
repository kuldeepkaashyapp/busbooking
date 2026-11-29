import dotenv from "dotenv";
import mongoose from "mongoose";
import Booking from "./models/booking";
import Bus from "./models/bus";

dotenv.config();

const TOTAL_SEATS = 40;
const SEATS_PER_ROW = 4;

/** 40 seats in a 2+2 layout, with roughly a quarter randomly unavailable. */
const createSeats = (seatType: string, alwaysAvailable: number[] = []) =>
  Array.from({ length: TOTAL_SEATS }, (_, index) => {
    const seatNumber = index + 1;
    const row = Math.floor(index / SEATS_PER_ROW) + 1;
    return {
      seatNumber,
      row,
      column: (index % SEATS_PER_ROW) + 1,
      seatType,
      isAvailable: alwaysAvailable.includes(seatNumber) || Math.random() > 0.25,
      ...(seatType === "sleeper" && { sleeperLevel: row <= 5 ? "lower" : "upper" }),
    };
  });

const route = { departureCity: "Bangalore", arrivalCity: "Chennai" };

const buses = [
  {
    ...route,
    name: "National Travels",
    departureTime: "2026-04-15T22:00",
    arrivalTime: "2026-04-16T05:00",
    price: 900,
    seatType: "sleeper",
    isAC: true,
    seats: createSeats("sleeper"),
    stops: [{ stopName: "Vellore", arrivalTime: "2026-04-16T02:00", departureTime: "2026-04-16T02:10" }],
  },
  {
    ...route,
    name: "KPN Travels",
    departureTime: "2026-04-15T14:00",
    arrivalTime: "2026-04-15T20:00",
    price: 700,
    seatType: "normal",
    isAC: false,
    seats: createSeats("normal", [34, 38]),
    stops: [{ stopName: "Vellore", arrivalTime: "2026-04-15T17:30", departureTime: "2026-04-15T17:40" }],
  },
  {
    ...route,
    name: "SRS Travels",
    departureTime: "2026-04-15T12:00",
    arrivalTime: "2026-04-15T18:00",
    price: 600,
    seatType: "normal",
    isAC: true,
    seats: createSeats("normal"),
    stops: [{ stopName: "Vellore", arrivalTime: "2026-04-15T15:30", departureTime: "2026-04-15T15:40" }],
  },
];

const seed = async () => {
  try {
    if (!process.env.MONGO_URL) throw new Error("MONGO_URL is not set in .env");
    await mongoose.connect(process.env.MONGO_URL);
    // Old bookings point at buses that are about to be replaced.
    await Booking.deleteMany({});
    await Bus.deleteMany({});
    await Bus.insertMany(buses);
    console.log(`Seeded ${buses.length} buses`);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
