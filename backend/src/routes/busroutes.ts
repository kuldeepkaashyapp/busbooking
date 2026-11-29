import { Router } from "express";
import { getBusById, getBuses, lockSeats } from "../controllers/busController";

const router = Router();

router.get("/", getBuses);
router.get("/:id", getBusById);
router.post("/:id/lock", lockSeats);

export default router;
