import express from "express";
import {
  getParts,
  getFeaturedParts,
  getPartById,
  createPart,
  updatePart,
  deletePart,
  getMyParts,
} from "../controllers/partController.js";
import { protect, seller } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.get("/featured", getFeaturedParts);
router.get("/mine/list", protect, seller, getMyParts);

router.route("/").get(getParts).post(protect, seller, upload.array("images", 6), createPart);

router
  .route("/:id")
  .get(getPartById)
  .put(protect, seller, upload.array("images", 6), updatePart)
  .delete(protect, seller, deletePart);

export default router;
