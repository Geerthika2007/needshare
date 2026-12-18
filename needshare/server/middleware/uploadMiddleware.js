import path from "path";
import multer from "multer";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGES_PER_ITEM = 5;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const mime = (file.mimetype || "").toLowerCase();

  if (!ALLOWED_MIME_TYPES.has(mime) || (ext && !ALLOWED_EXTENSIONS.has(ext))) {
    const err = new Error(
      "Invalid image format. Only JPG, JPEG, PNG, and WEBP files are allowed."
    );
    err.statusCode = 400;
    return cb(err, false);
  }

  cb(null, true);
};

const uploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: MAX_IMAGES_PER_ITEM,
  },
});

/**
 * Verify image magic bytes on the backend to block spoofed file extensions.
 */
export const hasValidImageMagicBytes = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  // WEBP: "RIFF".... "WEBP"
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  return isJpeg || isPng || isWebp;
};

/**
 * Express middleware handling up to 5 multipart image uploads under field "images".
 */
export const uploadItemImages = (req, res, next) => {
  uploader.array("images", MAX_IMAGES_PER_ITEM)(req, res, (err) => {
    if (!err) {
      if (Array.isArray(req.files)) {
        for (const file of req.files) {
          if (!hasValidImageMagicBytes(file.buffer)) {
            return res.status(400).json({
              success: false,
              message: `File "${file.originalname}" is not a valid JPG, PNG, or WEBP image.`,
            });
          }
        }
      }
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "Each image must be 5 MB or smaller.",
        });
      }
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
          success: false,
          message: `You can upload a maximum of ${MAX_IMAGES_PER_ITEM} images per item.`,
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || "Image upload validation failed.",
    });
  });
};
