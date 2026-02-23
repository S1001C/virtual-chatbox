const express = require("express");
const router = express.Router();

const {
  startAttendance,
  markPresent,
  endAttendance,
  getAttendance
} = require("../controllers/attendancecontroller");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post("/start", protect, authorize("teacher"), startAttendance);
router.post("/mark", protect, authorize("student"), markPresent);
router.post("/end/:attendanceId", protect, authorize("teacher"), endAttendance);
router.get("/:classId", protect, authorize("teacher"), getAttendance);

module.exports = router;
