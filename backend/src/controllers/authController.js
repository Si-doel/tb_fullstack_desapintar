import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

// ========================================
// REGISTER MASYARAKAT
// ========================================

export const register = async (req, res) => {
  const gagal = (status, message) =>
    res.status(status).json({ success: false, message });

  try {
    const {
      nama,
      email,
      password,
      nik,
      nomorHp,
      alamat,
      tempatLahir,
      tanggalLahir,
      jenisKelamin,
    } = req.body;

    const semua = [
      nama,
      email,
      password,
      nik,
      nomorHp,
      alamat,
      tempatLahir,
      tanggalLahir,
      jenisKelamin,
    ];

    if (semua.some((v) => typeof v !== "string" || !v.trim())) {
      return gagal(400, "Semua data wajib diisi.");
    }

    const emailNormal = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormal))
      return gagal(400, "Format email tidak valid.");
    if (password.length < 8) return gagal(400, "Password minimal 8 karakter.");
    if (!/^\d{16}$/.test(nik))
      return gagal(400, "NIK harus terdiri dari 16 digit angka.");
    if (!/^\d{10,15}$/.test(nomorHp))
      return gagal(400, "Nomor HP harus 10 sampai 15 digit.");
    if (!["LAKI_LAKI", "PEREMPUAN"].includes(jenisKelamin))
      return gagal(400, "Jenis kelamin harus LAKI_LAKI atau PEREMPUAN.");

    const lahir = new Date(`${tanggalLahir}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahir) ||
      Number.isNaN(lahir.getTime()) ||
      lahir.toISOString().slice(0, 10) !== tanggalLahir ||
      lahir > new Date()
    ) {
      return gagal(400, "Tanggal lahir tidak valid (YYYY-MM-DD).");
    }

    const kataSandiHash = await bcrypt.hash(password, 12);

    // Kalau salah satu gagal, keduanya dibatalkan
    const pengguna = await prisma.$transaction(async (tx) => {
      const baru = await tx.pengguna.create({
        data: {
          nama: nama.trim(),
          email: emailNormal,
          kataSandiHash,
          peran: "MASYARAKAT",
        },
        select: {
          id: true,
          nama: true,
          email: true,
          peran: true,
          statusAktif: true,
          dibuatPada: true,
        },
      });

      await tx.dataWarga.create({
        data: {
          penggunaId: baru.id,
          nik,
          nomorHp,
          alamat: alamat.trim(),
          tempatLahir: tempatLahir.trim(),
          tanggalLahir: lahir,
          jenisKelamin,
        },
      });

      return baru;
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil.",
      data: pengguna,
    });
  } catch (error) {
    console.error("Register error:", error.code || error.message);

    if (error.code === "P2002") {
      return gagal(409, "Email atau NIK sudah terdaftar.");
    }

    return gagal(500, "Terjadi kesalahan pada server.");
  }
};

// ========================================
// LOGIN PENGGUNA
// ========================================

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi.",
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Format input tidak valid.",
      });
    }

    const emailNormal = email.trim().toLowerCase();

    // Cari pengguna berdasarkan email
    const pengguna = await prisma.pengguna.findUnique({
      where: {
        email: emailNormal,
      },
    });

    if (!pengguna) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    // Periksa status akun
    if (!pengguna.statusAktif) {
      return res.status(403).json({
        success: false,
        message: "Akun tidak aktif. Silakan hubungi admin.",
      });
    }

    // Verifikasi password
    const passwordCocok = await bcrypt.compare(
      password,
      pengguna.kataSandiHash,
    );

    if (!passwordCocok) {
      return res.status(401).json({
        success: false,
        message: "Email atau password salah.",
      });
    }

    // Pastikan JWT_SECRET tersedia
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET belum dikonfigurasi.");
    }

    // Buat token JWT
    const token = jwt.sign(
      {
        peran: pengguna.peran,
      },
      process.env.JWT_SECRET,
      {
        subject: pengguna.id,
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    return res.status(200).json({
      success: true,
      message: "Login berhasil.",
      data: {
        pengguna: {
          id: pengguna.id,
          nama: pengguna.nama,
          email: pengguna.email,
          peran: pengguna.peran,
        },
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
};

// ========================================
// GET PROFILE / CURRENT USER
// ========================================

export const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Data pengguna berhasil diambil.",
      data: {
        pengguna: req.pengguna,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
};

export const updateAkun = async (req, res) => {
  const gagal = (status, message) =>
    res.status(status).json({ success: false, message });

  try {
    const { nama, email, passwordLama, passwordBaru } = req.body;

    if (
      [nama, email, passwordLama].some(
        (v) => typeof v !== "string" || !v.trim(),
      )
    )
      return gagal(400, "Nama, email, dan password saat ini wajib diisi.");

    const emailNormal = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormal))
      return gagal(400, "Format email tidak valid.");

    const pengguna = await prisma.pengguna.findUnique({
      where: { id: req.pengguna.id },
    });
    if (
      !pengguna ||
      !(await bcrypt.compare(passwordLama, pengguna.kataSandiHash))
    )
      return gagal(400, "Password saat ini salah.");

    const data = { nama: nama.trim(), email: emailNormal };

    if (passwordBaru) {
      if (typeof passwordBaru !== "string" || passwordBaru.length < 8)
        return gagal(400, "Password baru minimal 8 karakter.");
      data.kataSandiHash = await bcrypt.hash(passwordBaru, 12);
    }

    const hasil = await prisma.pengguna.update({
      where: { id: req.pengguna.id },
      data,
      select: { id: true, nama: true, email: true, peran: true },
    });

    return res.status(200).json({
      success: true,
      message: "Akun berhasil diperbarui.",
      data: { pengguna: hasil },
    });
  } catch (error) {
    console.error("Update akun error:", error.code || error.message);
    if (error.code === "P2002") return gagal(409, "Email sudah terdaftar.");
    return gagal(500, "Terjadi kesalahan pada server.");
  }
};
