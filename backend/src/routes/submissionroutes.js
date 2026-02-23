const express = require("express");
const router = express.Router();

const { submitAssignment } = require("../controllers/submissioncontroller");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post("/submit", protect, authorize("student"), submitAssignment);

module.exports = router;
