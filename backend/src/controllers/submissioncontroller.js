const Submission = require("../models/submission");
const Assignment = require("../models/assignment");

// 👩‍🎓 Submit assignment
exports.submitAssignment = async (req, res) => {
  try {
    const { assignmentId, content } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    if (new Date() > assignment.deadline) {
      return res.status(400).json({ message: "Deadline passed" });
    }

    const submission = await Submission.create({
      assignmentId,
      student: req.user._id,
      content
    });

    res.status(201).json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
