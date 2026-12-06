const multer = require("multer");

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

// Temporarily store the image in memory
const storage = multer.memoryStorage();

// Validate the declared file type
const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    return cb(null, true);
  }

  const error = new Error(
    "Only JPEG, PNG and WebP images are allowed"
  );

  error.status = 400;
  cb(error, false);
};

// Configure Multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 15,
    fieldSize: 10240
  }
});

module.exports = upload;