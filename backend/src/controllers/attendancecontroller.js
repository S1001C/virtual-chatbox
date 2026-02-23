const Attendance = require("../models/attendance");
const Classroom = require("../models/classroom");

// 👨‍🏫 Start attendance
exports.startAttendance = async (req, res) => {
  try {
    const { classId } = req.body;

    const classroom = await Classroom.findById(classId);
    if (!classroom || !classroom.isActive) {
      return res.status(400).json({ message: "Class inactive or not found" });
    }

    if (classroom.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    const existing = await Attendance.findOne({
  classId,
  isOpen: true
});

if (existing) {
  return res.status(400).json({
    message: "Attendance already active"
  });
}


    const attendance = await Attendance.create({
      classId,
      startedBy: req.user._id
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 👩‍🎓 Mark present
exports.markPresent = async (req, res) => {
  try {
    const { attendanceId } = req.body;

    const attendance = await Attendance.findById(attendanceId);
    if (!attendance || !attendance.isOpen) {
      return res.status(400).json({ message: "Attendance closed" });
    }
    const classroom = await Classroom.findById(attendance.classId);

    if (!classroom.students.includes(req.user._id)) {
    return res.status(403).json({ message: "Not enrolled in this class" });
}


    // 🛡️ Prevent proxy + duplicate
    const updated = await Attendance.updateOne(
      { _id: attendanceId },
      { $addToSet: { presentStudents: req.user._id } }
    );

    if (updated.modifiedCount === 0) {
      return res.status(400).json({ message: "Already marked present" });
    }

    res.json({ message: "Attendance marked successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// 👨‍🏫 End attendance
exports.endAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
if (attendance.startedBy.toString() !== req.user._id.toString()) {
  return res.status(403).json({ message: "Not authorized" });
}

    const attendance = await Attendance.findById(attendanceId);
    if (!attendance) {
      return res.status(404).json({ message: "Attendance not found" });
    }

    attendance.isOpen = false;
    await attendance.save();

    res.json({ message: "Attendance closed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📊 View attendance
exports.getAttendance = async (req, res) => {
  try {
    const { classId } = req.params;

    const records = await Attendance.find({ classId })
      .populate("presentStudents", "name email")
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
