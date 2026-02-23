const express = require("express");
const router = express.Router();

const {
  uploadMaterial,
  getMaterials
} = require("../controllers/materialcontroller");

const upload = require("../middleware/uploadMiddleware");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.post(
  "/upload",
  protect,
  authorize("teacher"),
  upload.single("file"),
  uploadMaterial
);

router.get("/:classId", protect, getMaterials);

module.exports = router;
