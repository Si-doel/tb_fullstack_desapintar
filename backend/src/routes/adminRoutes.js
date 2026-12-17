import express from "express";

import { verifyToken, authorizeRole } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Dashboard khusus Admin
router.get("/dashboard", verifyToken, authorizeRole("ADMIN"), (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Selamat datang di Dashboard Admin BaleDesa Mekarwangi.",
    data: {
      pengguna: req.pengguna,
    },
  });
});

export default router;
