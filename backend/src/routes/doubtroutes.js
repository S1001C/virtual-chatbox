const express = require("express");
const router = express.Router();

const {
  askDoubt,
  answerDoubt,
  getClassDoubts
} = require("../controllers/doubtcontroller");

const { protect } = require("../middleware/authMiddleware");

router.post("/ask", protect, askDoubt);
router.post("/answer/:doubtId", protect, answerDoubt);
router.get("/:classId", protect, getClassDoubts);

module.exports = router;
