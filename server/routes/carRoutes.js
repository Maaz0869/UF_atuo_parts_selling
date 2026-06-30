import express from "express";
import {
  getCars,
  getFeaturedCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
  getMyCars,
} from "../controllers/carController.js";
import { protect, seller } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// Specific routes before "/:id" to avoid clashes
router.get("/featured", getFeaturedCars);
router.get("/mine/list", protect, seller, getMyCars);

router.route("/").get(getCars).post(protect, seller, upload.array("images", 6), createCar);

router
  .route("/:id")
  .get(getCarById)
  .put(protect, seller, upload.array("images", 6), updateCar)
  .delete(protect, seller, deleteCar);

export default router;
