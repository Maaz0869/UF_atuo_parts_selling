import express from "express";
import {
  getStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getAllCars,
  getAllParts,
} from "../controllers/adminController.js";
import { protect, admin } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require an authenticated admin
router.use(protect, admin);

router.get("/stats", getStats);
router.get("/users", getUsers);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);
router.get("/cars", getAllCars);
router.get("/parts", getAllParts);

export default router;
