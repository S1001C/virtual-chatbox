const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Classroom",
      required: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    startedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    isOpen: {
      type: Boolean,
      default: true
    },
    closedAt: {
      type: Date
    },
    presentStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

// Only one active attendance per class
attendanceSchema.index(
  { classId: 1, isOpen: 1 },
  { partialFilterExpression: { isOpen: true } }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
