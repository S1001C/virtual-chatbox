const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const { uploadFile } = require("../controllers/uploadcontroller");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, upload.single("file"), uploadFile);

module.exports = router;
