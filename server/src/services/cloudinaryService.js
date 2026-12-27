import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";
import { hasCloudinaryConfig } from "../config/env.js";

export const uploadBufferToCloudinary = (buffer, folder, resourceType = "auto") => {
  if (!hasCloudinaryConfig()) {
    const err = new Error("Cloudinary is not configured");
    err.code = "CLOUDINARY_NOT_CONFIGURED";
    throw err;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    Readable.from(buffer).pipe(stream);
  });
};

