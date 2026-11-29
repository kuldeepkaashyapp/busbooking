import type { Bus } from "./types";

// Times are local date-times such as "2026-04-15T22:00".
const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export const timeRange = (bus: Bus) =>
  `${formatTime(bus.departureTime)} – ${formatTime(bus.arrivalTime)}`;

export const dateRange = (bus: Bus) => {
  const start = formatDate(bus.departureTime);
  const end = formatDate(bus.arrivalTime);
  return start === end ? start : `${start} – ${end}`;
};

export const busType = (bus: Bus) => `${bus.isAC ? "AC" : "Non-AC"} ${bus.seatType}`;

export const formatTimer = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};
