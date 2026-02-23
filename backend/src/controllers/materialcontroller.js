const cloudinary = require("../config/cloudinary");
const Material = require("../models/material");
const Classroom = require("../models/classroom");

// 👨‍🏫 Upload material
exports.uploadMaterial = async (req, res) => {
  try {
    const { classId, title } = req.body;

    const classroom = await Classroom.findById(classId);
    if (!classroom || classroom.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "virtual_classroom"
    });

    const material = await Material.create({
      classId,
      title,
      fileUrl: result.secure_url,
      uploadedBy: req.user._id
    });

    res.status(201).json(material);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📄 Get materials
exports.getMaterials = async (req, res) => {
  try {
    const { classId } = req.params;

    const materials = await Material.find({ classId }).sort({
      createdAt: -1
    });

    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
