const cloudinary = require("../config/cloudinary");

exports.uploadFile = async (req, res) => {
  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "classroom_files",
      resource_type: "raw"
    });

    res.json({
      fileUrl: result.secure_url,
      fileName: req.file.originalname
    });
  } catch (err) {
    res.status(500).json({ message: "Upload failed" });
  }
};
