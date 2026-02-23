const express = require("express");
const router = express.Router();
const { getClassMessages } = require("../controllers/messagecontroller");
const { protect } = require("../middleware/authMiddleware");

router.get("/:classId", protect, getClassMessages);

module.exports = router;
