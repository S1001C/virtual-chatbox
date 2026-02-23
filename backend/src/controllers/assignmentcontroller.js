const Assignment = require("../models/assignment");
const Classroom = require("../models/classroom");

// 👨‍🏫 Create assignment (Teacher)
exports.createAssignment = async (req, res) => {
  try {
    const { classId, title, description, deadline } = req.body;

    const classroom = await Classroom.findById(classId);
    if (!classroom || !classroom.isActive) {
      return res.status(400).json({ message: "Class inactive or not found" });
    }

    if (classroom.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const assignment = await Assignment.create({
      classId,
      title,
      description,
      deadline,
      createdBy: req.user._id
    });

    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📄 Get assignments for a class
exports.getAssignments = async (req, res) => {
  try {
    const { classId } = req.params;

    const assignments = await Assignment.find({ classId }).sort({
      createdAt: -1
    });

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
