import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    busId: { type: mongoose.Schema.Types.ObjectId, ref: "Bus" },
    seatsBooked: [Number],
    passengers: [{ name: String, age: Number, gender: String }],
    totalPrice: Number,
  },
  { timestamps: { createdAt: "booking_time", updatedAt: false } }
);

export default mongoose.model("Booking", bookingSchema);
