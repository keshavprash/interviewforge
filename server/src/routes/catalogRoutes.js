import express from "express";
import { listCatalog } from "../controllers/catalogController.js";

const router = express.Router();
router.get("/", listCatalog);
export default router;
