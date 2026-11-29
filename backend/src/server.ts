import express, { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import busRoutes from "./routes/busroutes";
import bookingRoutes from "./routes/bookingroutes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "OK", message: "Bus Booking API running" });
});

app.use("/api/buses", busRoutes);
app.use("/api/bookings", bookingRoutes);

// JSON error responses for malformed requests and unexpected failures.
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err.status && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ message: "Invalid request" });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "Server error. Please try again." });
});

mongoose
  .connect(process.env.MONGO_URL as string)
  .then(() => console.log("DB connected"))
  .catch((err) => console.log(err));

app.listen(5000, () => console.log("Server running on 5000"));
