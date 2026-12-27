import express from "express";
import { adminAnalytics, createChallenge, createQuestion, listQuestions, listUsers, updateUserRole } from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/auth.js";
import { createCatalogEntry, listAdminCatalog, updateCatalogEntry } from "../controllers/catalogController.js";

const router = express.Router();

router.use(protect, authorize("admin"));
router.get("/analytics", adminAnalytics);
router.get("/users", listUsers);
router.patch("/users/:id/role", updateUserRole);
router.get("/questions", listQuestions);
router.post("/questions", createQuestion);
router.post("/challenges", createChallenge);
router.get("/catalog", listAdminCatalog);
router.post("/catalog", createCatalogEntry);
router.patch("/catalog/:id", updateCatalogEntry);

export default router;
