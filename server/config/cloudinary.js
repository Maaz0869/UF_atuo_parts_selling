import { v2 as cloudinary } from "cloudinary";

/**
 * Configure the Cloudinary SDK from environment variables.
 * Used by the upload middleware/controllers to store listing images.
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;
