const sharp = require("sharp");
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const uploadDirectory = path.join(__dirname, "../uploads");

const allowedFormats = ["jpeg", "png", "webp"];

// Validate and save a profile picture
const saveProfilePicture = async (file) => {
  if (!file) {
    return null;
  }

  let imageBuffer;

  try {
    const image = sharp(file.buffer, {
      limitInputPixels: 25000000
    });

    const metadata = await image.metadata();

    if (!allowedFormats.includes(metadata.format)) {
      throw new Error("Unsupported image format");
    }

    imageBuffer = await image
      .rotate()
      .resize(800, 800, {
        fit: "inside",
        withoutEnlargement: true
      })
      .webp({ quality: 85 })
      .toBuffer();

  } catch (error) {
    const uploadError = new Error(
      "Invalid image. Only valid JPEG, PNG and WebP images are allowed"
    );

    uploadError.status = 400;
    throw uploadError;
  }

  await fs.mkdir(uploadDirectory, { recursive: true });

  const filename = `${randomUUID()}.webp`;
  const filePath = path.join(uploadDirectory, filename);

  await fs.writeFile(filePath, imageBuffer, { flag: "wx" });

  return `/uploads/${filename}`;
};

// Safely delete a stored profile picture
const deleteProfilePicture = async (picturePath) => {
  if (!picturePath) {
    return;
  }

  const validPath =
    /^\/uploads\/[a-f0-9-]{36}\.webp$/i;

  if (!validPath.test(picturePath)) {
    return;
  }

  const filename = path.basename(picturePath);
  const filePath = path.join(uploadDirectory, filename);

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};

module.exports = {
  saveProfilePicture,
  deleteProfilePicture
};