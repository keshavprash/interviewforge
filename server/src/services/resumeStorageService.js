import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const uploadsRoot = path.join(process.cwd(), "uploads", "resumes");
const recordingsRoot = path.join(process.cwd(), "uploads", "recordings");

const ensureDir = () => {
  fs.mkdirSync(uploadsRoot, { recursive: true });
};

export const saveResumeToLocal = async ({ buffer, originalname }) => {
  ensureDir();

  const safeOriginal = String(originalname || "resume").replace(/[^a-zA-Z0-9._-]/g, "_");
  const id = uuidv4();
  const filename = `${id}_${safeOriginal}`;
  const filepath = path.join(uploadsRoot, filename);

  await fs.promises.writeFile(filepath, buffer);

  return {
    storageProvider: "local",
    localFileName: filename
  };
};

export const saveRecordingToLocal = async ({ buffer, originalname }) => {
  await fs.promises.mkdir(recordingsRoot, { recursive: true });
  const extension = path.extname(String(originalname || "recording.webm")).replace(/[^.a-zA-Z0-9]/g, "") || ".webm";
  const filename = `${uuidv4()}${extension}`;
  await fs.promises.writeFile(path.join(recordingsRoot, filename), buffer);
  return { storageProvider: "local", localFileName: filename };
};
