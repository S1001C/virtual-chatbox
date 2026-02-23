const mongoose = require("mongoose");

const classroomSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    classCode: {
      type: String,
      unique: true,
      required: true
    },
    isActive: {
  type: Boolean,
  default: true
},
students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],mutedStudents: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "User"
}],
isChatLocked: {
  type: Boolean,
  default: false
}
  },
  { timestamps: true }
);

module.exports = mongoose.model("Classroom", classroomSchema);
