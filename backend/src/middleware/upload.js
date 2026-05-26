const multer = require("multer");
const path = require("path");
const fs = require("fs");

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"]);
const MODEL_EXTENSIONS = new Set([".glb", ".gltf", ".stl"]);

const TWO_GB = 2 * 1024 * 1024 * 1024;

const createUploader = (folderName, kind = "image") => {
  const uploadDir = path.join(__dirname, `../../uploads/${folderName}`);
  fs.mkdirSync(uploadDir, { recursive: true });

  const allowed = kind === "model" ? MODEL_EXTENSIONS : IMAGE_EXTENSIONS;

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();
      const baseName = path
        .basename(file.originalname || "file", ext)
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      cb(null, `${folderName}-${Date.now()}-${baseName}${ext}`);
    },
  });

  return multer({
    storage,
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();

      if (!allowed.has(ext)) {
        const message =
          kind === "model"
            ? "Only .glb, .gltf, and .stl files are allowed."
            : "Only image files are allowed.";
        return cb(new Error(message));
      }

      cb(null, true);
    },
    limits: {
      fileSize: kind === "model" ? TWO_GB : 10 * 1024 * 1024,
    },
  });
};

module.exports = { createUploader };