const express = require("express");
const router = express.Router();
const endclass=require("../controllers/classroomcontroller");
const {
  createClass,
  joinClass
} = require("../controllers/classroomcontroller");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// Teacher creates class
router.post("/create", protect, authorize("teacher"), createClass);

// Student joins class
router.post("/join", protect, authorize("student"), joinClass);

// end classroom
router.post("/end/:classId", protect, authorize("teacher"), endclass.endClass);
module.exports = router;
