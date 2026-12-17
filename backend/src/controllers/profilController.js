import prisma from "../config/prisma.js";

// ========================================
// MELIHAT PROFIL WARGA
// ========================================

export const getProfil = async (req, res) => {
  try {
    const profil = await prisma.dataWarga.findUnique({
      where: {
        penggunaId: req.pengguna.id,
      },
      select: {
        id: true,
        nik: true,
        nomorHp: true,
        alamat: true,
        tempatLahir: true,
        tanggalLahir: true,
        jenisKelamin: true,
        dibuatPada: true,
        diperbaruiPada: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: profil
        ? "Profil warga berhasil diambil."
        : "Profil warga belum dilengkapi.",
      data: {
        profil,
      },
    });
  } catch (error) {
    console.error("Get profil error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
};

// ========================================
// MENAMBAH / MEMPERBARUI PROFIL WARGA
// ========================================

export const updateProfil = async (req, res) => {
  try {
    const { nik, nomorHp, alamat, tempatLahir, tanggalLahir, jenisKelamin } =
      req.body;

    // Validasi NIK
    if (nik !== undefined && nik !== null && nik !== "") {
      if (typeof nik !== "string" || !/^\d{16}$/.test(nik)) {
        return res.status(400).json({
          success: false,
          message: "NIK harus terdiri dari 16 digit angka.",
        });
      }
    }

    // Validasi nomor HP
    if (nomorHp !== undefined && nomorHp !== null && nomorHp !== "") {
      if (typeof nomorHp !== "string" || !/^\d{10,15}$/.test(nomorHp)) {
        return res.status(400).json({
          success: false,
          message: "Nomor HP harus terdiri dari 10 sampai 15 digit.",
        });
      }
    }

    // Validasi tanggal lahir
    let tanggalLahirDate = undefined;

    if (tanggalLahir !== undefined) {
      if (tanggalLahir === null || tanggalLahir === "") {
        tanggalLahirDate = null;
      } else {
        if (
          typeof tanggalLahir !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(tanggalLahir)
        ) {
          return res.status(400).json({
            success: false,
            message: "Format tanggal lahir harus YYYY-MM-DD.",
          });
        }

        const date = new Date(`${tanggalLahir}T00:00:00.000Z`);

        if (
          Number.isNaN(date.getTime()) ||
          date.toISOString().slice(0, 10) !== tanggalLahir
        ) {
          return res.status(400).json({
            success: false,
            message: "Tanggal lahir tidak valid.",
          });
        }

        if (date > new Date()) {
          return res.status(400).json({
            success: false,
            message: "Tanggal lahir tidak boleh di masa depan.",
          });
        }

        tanggalLahirDate = date;
      }
    }

    // Validasi jenis kelamin
    if (
      jenisKelamin !== undefined &&
      jenisKelamin !== null &&
      !["LAKI_LAKI", "PEREMPUAN"].includes(jenisKelamin)
    ) {
      return res.status(400).json({
        success: false,
        message: "Jenis kelamin harus LAKI_LAKI atau PEREMPUAN.",
      });
    }

    // Data yang boleh ditambahkan atau diperbarui
    const dataProfil = {};

    if (nik !== undefined) {
      dataProfil.nik = nik || null;
    }

    if (nomorHp !== undefined) {
      dataProfil.nomorHp = nomorHp || null;
    }

    if (alamat !== undefined) {
      dataProfil.alamat = alamat;
    }

    if (tempatLahir !== undefined) {
      dataProfil.tempatLahir = tempatLahir;
    }

    if (tanggalLahirDate !== undefined) {
      dataProfil.tanggalLahir = tanggalLahirDate;
    }

    if (jenisKelamin !== undefined) {
      dataProfil.jenisKelamin = jenisKelamin;
    }

    // Jika profil belum ada, buat profil baru.
    // Jika sudah ada, perbarui profil tersebut.
    const profil = await prisma.dataWarga.upsert({
      where: {
        penggunaId: req.pengguna.id,
      },
      create: {
        penggunaId: req.pengguna.id,
        ...dataProfil,
      },
      update: dataProfil,
      select: {
        id: true,
        nik: true,
        nomorHp: true,
        alamat: true,
        tempatLahir: true,
        tanggalLahir: true,
        jenisKelamin: true,
        dibuatPada: true,
        diperbaruiPada: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Profil warga berhasil disimpan.",
      data: {
        profil,
      },
    });
  } catch (error) {
    console.error("Update profil error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "NIK sudah digunakan oleh warga lain.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
};
