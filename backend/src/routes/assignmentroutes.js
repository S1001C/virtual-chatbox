const express = require("express");
const router = express.Router();

const {
  createAssignment,
  getAssignments
} = require("../controllers/assignmentcontroller");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post("/create", protect, authorize("teacher"), createAssignment);
router.get("/:classId", protect, getAssignments);

module.exports = router;
