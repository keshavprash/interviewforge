import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (file.mimetype === "application/pdf" || file.mimetype.startsWith("audio/")) return cb(null, true);
  const error = new Error("Only PDF resumes and audio recordings are supported");
  error.statusCode = 400;
  cb(error);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
});
