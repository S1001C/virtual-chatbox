const Classroom = require("../models/classroom");
const crypto = require("crypto");

// CREATE CLASS (Teacher)
exports.createClass = async (req, res) => {
  try {
    const { title, description } = req.body;

    const classCode = crypto.randomBytes(3).toString("hex");

    const classroom = await Classroom.create({
      title,
      description,
      teacher: req.user._id,
      classCode
    });

    res.status(201).json(classroom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// END CLASS 
// END CLASS (Teacher)
exports.endClass = async (req, res) => {
  try {
    const { classId } = req.params;

    const classroom = await Classroom.findById(classId);

    if (!classroom) {
      return res.status(404).json({ message: "Class not found" });
    }

    // Only creator teacher can end it
    if (classroom.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    classroom.isActive = false;
    await classroom.save();

    res.json({ message: "Class ended successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// JOIN CLASS (Student)
exports.joinClass = async (req, res) => {
  try {
    const { classCode } = req.body;

    const classroom = await Classroom.findOne({ classCode });
    if (!classroom) {
      return res.status(404).json({ message: "Class not found" });
    }

    if (classroom.students.includes(req.user._id)) {
      return res.status(400).json({ message: "Already joined" });
    }

    classroom.students.push(req.user._id);
    await classroom.save();

    res.json({ message: "Joined class successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
