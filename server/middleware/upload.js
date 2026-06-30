import multer from "multer";
import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";

/**
 * Multer stores files in memory; we then stream them to Cloudinary.
 * Accept up to 6 images per listing, 5MB each, images only.
 */
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
});

/**
 * Upload a single in-memory file buffer to Cloudinary.
 * Returns { url, publicId }.
 */
export const uploadBufferToCloudinary = (buffer, folder = "uf-auto") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

/**
 * Upload an array of multer files and return [{ url, publicId }].
 */
export const uploadImages = async (files = [], folder = "uf-auto") => {
  if (!files.length) return [];
  const uploads = files.map((file) =>
    uploadBufferToCloudinary(file.buffer, folder)
  );
  return Promise.all(uploads);
};

/**
 * Delete images from Cloudinary by their public IDs.
 */
export const deleteImages = async (images = []) => {
  const deletions = images
    .filter((img) => img.publicId)
    .map((img) => cloudinary.uploader.destroy(img.publicId));
  return Promise.allSettled(deletions);
};
