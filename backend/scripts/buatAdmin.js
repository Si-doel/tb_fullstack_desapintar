import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

async function buatAdmin() {
  try {
    const nama = process.env.ADMIN_NAMA;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!nama || !email || !password) {
      throw new Error(
        "ADMIN_NAMA, ADMIN_EMAIL, dan ADMIN_PASSWORD wajib diisi di .env",
      );
    }

    if (password.length < 8) {
      throw new Error("Password admin minimal 8 karakter.");
    }

    // Periksa apakah email sudah digunakan
    const adminExist = await prisma.pengguna.findUnique({
      where: { email },
    });

    if (adminExist) {
      throw new Error(
        "Email sudah terdaftar. Gunakan email lain untuk akun admin.",
      );
    }

    // Hash password
    const kataSandiHash = await bcrypt.hash(password, 12);

    // Buat akun admin
    const admin = await prisma.pengguna.create({
      data: {
        nama,
        email,
        kataSandiHash,
        peran: "ADMIN",
        statusAktif: true,
      },
      select: {
        id: true,
        nama: true,
        email: true,
        peran: true,
        statusAktif: true,
      },
    });

    console.log("Akun Admin berhasil dibuat:");
    console.log(admin);
  } catch (error) {
    console.error("Gagal membuat Admin:", error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

buatAdmin();
