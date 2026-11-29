export type SeatType = "normal" | "semi-sleeper" | "sleeper";
export type Gender = "Male" | "Female" | "Other";

export interface Seat {
  seatNumber: number;
  row: number;
  column: number;
  seatType: string;
  isAvailable: boolean;
  sleeperLevel?: "upper" | "lower";
}

export interface Bus {
  _id: string;
  name: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  seatType: SeatType;
  isAC: boolean;
}

/** The seats this browser session has temporarily reserved. */
export interface Hold {
  seats: number[];
  remainingMs: number;
}

export interface BusDetails extends Bus {
  seats: Seat[];
  hold: Hold;
}

export interface Passenger {
  name: string;
  age: number;
  gender: Gender;
}

export interface Booking {
  bookingId: string;
  bus: Bus;
  seatsBooked: number[];
  passengers: Passenger[];
  totalPrice: number;
  bookingTime: string;
}
