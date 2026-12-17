import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

// ========================================
// VERIFY TOKEN
// ========================================

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Periksa apakah token tersedia
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token autentikasi tidak ditemukan.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Pastikan JWT_SECRET tersedia
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET belum dikonfigurasi.");
    }

    // Verifikasi token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Ambil data pengguna terbaru dari database
    const pengguna = await prisma.pengguna.findUnique({
      where: {
        id: decoded.sub,
      },
      select: {
        id: true,
        nama: true,
        email: true,
        peran: true,
        statusAktif: true,
      },
    });

    if (!pengguna) {
      return res.status(401).json({
        success: false,
        message: "Pengguna tidak ditemukan.",
      });
    }

    if (!pengguna.statusAktif) {
      return res.status(403).json({
        success: false,
        message: "Akun tidak aktif.",
      });
    }

    // Simpan identitas pengguna untuk digunakan controller
    req.pengguna = pengguna;

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Token tidak valid atau sudah kedaluwarsa.",
      });
    }

    console.error("Auth middleware error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
};

// ========================================
// AUTHORIZE ROLE
// ========================================

export const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.pengguna) {
      return res.status(401).json({
        success: false,
        message: "Silakan login terlebih dahulu.",
      });
    }

    if (!roles.includes(req.pengguna.peran)) {
      return res.status(403).json({
        success: false,
        message: "Anda tidak memiliki hak akses.",
      });
    }

    next();
  };
};
