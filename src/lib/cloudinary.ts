import { v2 as cloudinaryV2 } from "cloudinary";

cloudinaryV2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const hasCloudinaryConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

const cloudinary = {
  uploader: {
    upload: async (file: string, options?: Record<string, any>) => {
      if (hasCloudinaryConfig) {
        try {
          return await cloudinaryV2.uploader.upload(file, options);
        } catch (err) {
          console.warn("Cloudinary upload failed, using direct image data fallback:", err);
        }
      }
      return {
        secure_url: file || "/src/assets/images/odisha_stray_rescue_hero_1796445190753.jpg",
      };
    },
  },
};

export default cloudinary;