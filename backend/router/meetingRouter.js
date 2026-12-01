import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  createMeeting,
  getMeetingById,
  getMeetings,
  updateMeeting,
} from "../controllers/meetingController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", getMeetings);
router.post("/", createMeeting);
router.get("/:id", getMeetingById);
router.patch("/:id", updateMeeting);

export default router;
