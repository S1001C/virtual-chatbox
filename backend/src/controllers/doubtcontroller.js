const Doubt = require("../models/doubt");
const Classroom = require("../models/classroom");

// 👩‍🎓 Ask a doubt
exports.askDoubt = async (req, res) => {
  try {
    const { classId, question } = req.body;

    const classroom = await Classroom.findById(classId);
    if (!classroom || !classroom.isActive) {
      return res.status(400).json({ message: "Class inactive or not found" });
    }

    const doubt = await Doubt.create({
      classId,
      askedBy: req.user._id,
      question
    });

    res.status(201).json(doubt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 👨‍🏫 Answer a doubt
exports.answerDoubt = async (req, res) => {
  try {
    const { doubtId } = req.params;
    const { content } = req.body;

    const doubt = await Doubt.findById(doubtId);
    if (!doubt) {
      return res.status(404).json({ message: "Doubt not found" });
    }

    doubt.answers.push({
      answeredBy: req.user._id,
      content
    });

    await doubt.save();

    res.json(doubt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📄 Get doubts for a class
exports.getClassDoubts = async (req, res) => {
  try {
    const { classId } = req.params;

    const doubts = await Doubt.find({ classId })
      .populate("askedBy", "name role")
      .populate("answers.answeredBy", "name role")
      .sort({ createdAt: -1 });

    res.json(doubts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
