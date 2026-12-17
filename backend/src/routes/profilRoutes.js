import express from "express";

import { getProfil, updateProfil } from "../controllers/profilController.js";

import { verifyToken, authorizeRole } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Melihat profil masyarakat
router.get("/", verifyToken, authorizeRole("MASYARAKAT"), getProfil);

// Menambah atau memperbarui profil masyarakat
router.put("/", verifyToken, authorizeRole("MASYARAKAT"), updateProfil);

export default router;
