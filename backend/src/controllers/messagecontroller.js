const Message = require("../models/message");

exports.getClassMessages = async (req, res) => {
  try {
    const { classId } = req.params;

    const messages = await Message.find({ classId })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
