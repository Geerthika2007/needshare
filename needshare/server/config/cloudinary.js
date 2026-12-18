import { v2 as cloudinary } from "cloudinary";

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
};

configureCloudinary();

/**
 * Check whether real Cloudinary credentials are configured in server/.env.
 */
export const isCloudinaryConfigured = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;

  const isValid = (val) =>
    Boolean(val && val.trim() && !val.startsWith("your_cloudinary_"));

  return (
    isValid(CLOUDINARY_CLOUD_NAME) &&
    isValid(CLOUDINARY_API_KEY) &&
    isValid(CLOUDINARY_API_SECRET)
  );
};

/**
 * Upload an in-memory image buffer to Cloudinary under needshare/items.
 */
export const uploadBufferToCloudinary = (buffer, originalname = "item-image") => {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const safeName = originalname.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 50);

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "needshare/items",
        resource_type: "image",
        public_id: `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeName}`,
        transformation: [
          { width: 1400, height: 1400, crop: "limit" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
};

/**
 * Best-effort cleanup of Cloudinary images by public_id.
 */
export const deleteCloudinaryImages = async (publicIds = []) => {
  if (!isCloudinaryConfigured() || !Array.isArray(publicIds) || publicIds.length === 0) {
    return;
  }

  configureCloudinary();
  await Promise.allSettled(
    publicIds
      .filter(Boolean)
      .map((publicId) => cloudinary.uploader.destroy(publicId, { resource_type: "image" }))
  );
};

export default cloudinary;
