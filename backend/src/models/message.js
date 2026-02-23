const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Classroom",
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    content: {
      type: String,
      required: true
    },fileUrl: {
  type: String
},
fileName: {
  type: String
},
fileType: {
  type: String // "pdf"
}

  },
  
  { timestamps: true }
);

module.exports =
  mongoose.models.Message ||
  mongoose.model("Message", messageSchema);

