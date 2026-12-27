import dotenv from "dotenv";

dotenv.config();

const variables = [
  { name: "MONGODB_URI", required: true, feature: "database" },
  { name: "JWT_SECRET", required: true, feature: "authentication" },
  { name: "OPENAI_API_KEY", required: false, feature: "AI-generated interview content" },
  { name: "CLOUDINARY_CLOUD_NAME", required: false, feature: "resume and recording uploads" },
  { name: "CLOUDINARY_API_KEY", required: false, feature: "resume and recording uploads" },
  { name: "CLOUDINARY_API_SECRET", required: false, feature: "resume and recording uploads" }
];

export const validateEnvironment = () => {
  const missingRequired = [];

  for (const variable of variables) {
    if (process.env[variable.name]?.trim()) {
      console.log(`[env] ${variable.name}: configured`);
    } else {
      console.warn(`[env] WARNING: ${variable.name} is missing; ${variable.feature} may be unavailable.`);
      if (variable.required) missingRequired.push(variable.name);
    }
  }

  if (missingRequired.length) {
    throw new Error(`Missing required environment variables: ${missingRequired.join(", ")}`);
  }
  const jwtSecret = process.env.JWT_SECRET || "";
  if (process.env.NODE_ENV === "production" && (jwtSecret.length < 32 || /replace|secret/i.test(jwtSecret))) {
    throw new Error("JWT_SECRET must be a non-placeholder value of at least 32 characters in production");
  }
};

export const hasCloudinaryConfig = () => [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET"
].every((name) => Boolean(process.env[name]?.trim()));
