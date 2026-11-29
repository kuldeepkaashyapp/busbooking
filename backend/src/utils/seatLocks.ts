// Temporary seat reservations, kept in memory for a single server process.
// They only reserve seats while a user fills in the form: the permanent
// double-booking guarantee is the atomic update in bookingController.

export const LOCK_DURATION_MS = 2 * 60 * 1000;

interface Hold {
  seats: number[];
  expiresAt: number;
}

// busId -> holderId -> hold
const holdsByBus = new Map<string, Map<string, Hold>>();

/** Drops every expired hold of a bus and returns the live ones. */
const liveHolds = (busId: string): Map<string, Hold> => {
  const holds = holdsByBus.get(busId) ?? new Map<string, Hold>();
  const now = Date.now();
  for (const [holderId, hold] of holds) {
    if (hold.expiresAt <= now) holds.delete(holderId);
  }
  if (holds.size === 0) holdsByBus.delete(busId);
  return holds;
};

export const getHold = (busId: string, holderId: string) => {
  const hold = liveHolds(busId).get(holderId);
  return hold
    ? { seats: hold.seats, remainingMs: hold.expiresAt - Date.now() }
    : { seats: [] as number[], remainingMs: 0 };
};

export const seatsLockedByOthers = (busId: string, holderId?: string): Set<number> => {
  const locked = new Set<number>();
  for (const [id, hold] of liveHolds(busId)) {
    if (id !== holderId) hold.seats.forEach((seat) => locked.add(seat));
  }
  return locked;
};

/**
 * Replaces the holder's locked seats and returns any seats held by others.
 * Synchronous, so two requests can never lock the same seat. The two minutes
 * start at the first seat; changing the selection does not restart them.
 */
export const setHold = (busId: string, holderId: string, seats: number[]): number[] => {
  const taken = seatsLockedByOthers(busId, holderId);
  const conflicts = seats.filter((seat) => taken.has(seat));
  if (conflicts.length > 0) return conflicts;

  const holds = liveHolds(busId);
  const expiresAt = holds.get(holderId)?.expiresAt ?? Date.now() + LOCK_DURATION_MS;
  if (seats.length === 0) {
    holds.delete(holderId);
  } else {
    holds.set(holderId, { seats, expiresAt });
  }
  if (holds.size > 0) holdsByBus.set(busId, holds);
  else holdsByBus.delete(busId);
  return [];
};

export const releaseHold = (busId: string, holderId: string): void => {
  setHold(busId, holderId, []);
};
