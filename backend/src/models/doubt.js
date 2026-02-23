const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema(
  {
    answeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    content: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

const doubtSchema = new mongoose.Schema(
  {
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Classroom",
      required: true
    },
    askedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    question: {
      type: String,
      required: true
    },
    answers: [answerSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doubt", doubtSchema);
