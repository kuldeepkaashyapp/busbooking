import mongoose from "mongoose";

const stopSchema = new mongoose.Schema({
  stopName: String,
  departureTime: String,
  arrivalTime: String,
});

const seatSchema = new mongoose.Schema({
  seatNumber: Number,
  row: Number,
  column: Number,
  seatType: String,
  isAvailable: Boolean,
  sleeperLevel: { type: String, enum: ["upper", "lower"], default: undefined },
});

// departureTime / arrivalTime hold local date-times, e.g. "2026-04-15T22:00",
// so the travel date is part of the departure time.
const busSchema = new mongoose.Schema({
  name: String,
  departureCity: String,
  arrivalCity: String,
  departureTime: String,
  arrivalTime: String,
  price: Number,
  seatType: { type: String, enum: ["normal", "semi-sleeper", "sleeper"] },
  isAC: Boolean,
  seats: [seatSchema],
  stops: [stopSchema],
});

export default mongoose.model("Bus", busSchema);
