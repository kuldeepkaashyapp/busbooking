import axios from "axios";
import type { Booking, Bus, BusDetails, Hold, Passenger } from "./types";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

/** Identifies this browser tab as the owner of its temporary seat reservations. */
const getHolderId = (): string => {
  let id = sessionStorage.getItem("holderId");
  if (!id) {
    id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem("holderId", id);
  }
  return id;
};

export const fetchBuses = async (departureCity: string, arrivalCity: string, date: string) =>
  (await api.get<Bus[]>("/buses", { params: { departureCity, arrivalCity, date } })).data;

export const fetchBus = async (id: string) =>
  (await api.get<BusDetails>(`/buses/${id}`, { params: { holderId: getHolderId() } })).data;

export const lockSeats = async (id: string, seats: number[]) =>
  (await api.post<Hold>(`/buses/${id}/lock`, { holderId: getHolderId(), seats })).data;

export const createBooking = async (
  busId: string,
  seatsBooked: number[],
  passengers: Passenger[]
) =>
  (
    await api.post<Booking>("/bookings", {
      busId,
      seatsBooked,
      passengers,
      holderId: getHolderId(),
    })
  ).data;

export const errorMessage = (err: unknown): string =>
  (axios.isAxiosError(err) && err.response?.data?.message) ||
  "Could not reach the server. Please try again.";

export const isConflict = (err: unknown): boolean =>
  axios.isAxiosError(err) && err.response?.status === 409;
