import express from "express";

import {
  register,
  login,
  getMe,
  updateAkun,
} from "../controllers/authController.js";

import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Profil pengguna yang sedang login
router.get("/me", verifyToken, getMe);

router.put("/me", verifyToken, updateAkun);

export default router;
