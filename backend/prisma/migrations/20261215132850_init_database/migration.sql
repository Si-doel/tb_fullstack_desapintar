-- CreateEnum
CREATE TYPE "peran_pengguna" AS ENUM ('MASYARAKAT', 'ADMIN');

-- CreateEnum
CREATE TYPE "status_permohonan_surat" AS ENUM ('MENUNGGU', 'DIPROSES', 'DISETUJUI', 'DITOLAK', 'SELESAI');

-- CreateEnum
CREATE TYPE "status_pengaduan" AS ENUM ('MENUNGGU', 'DIPROSES', 'SELESAI', 'DITOLAK');

-- CreateEnum
CREATE TYPE "status_permohonan_ambulans" AS ENUM ('MENUNGGU', 'DIKONFIRMASI', 'DALAM_PERJALANAN', 'SELESAI', 'DITOLAK');

-- CreateTable
CREATE TABLE "pengguna" (
    "id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "kata_sandi_hash" TEXT NOT NULL,
    "peran" "peran_pengguna" NOT NULL DEFAULT 'MASYARAKAT',
    "status_aktif" BOOLEAN NOT NULL DEFAULT true,
    "dibuat_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbarui_pada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengguna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_warga" (
    "id" UUID NOT NULL,
    "pengguna_id" UUID NOT NULL,
    "nik" TEXT,
    "nomor_hp" TEXT,
    "alamat" TEXT,
    "tempat_lahir" TEXT,
    "tanggal_lahir" DATE,
    "jenis_kelamin" TEXT,
    "dibuat_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbarui_pada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "data_warga_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permohonan_surat" (
    "id" UUID NOT NULL,
    "pengguna_id" UUID NOT NULL,
    "jenis_surat" TEXT NOT NULL,
    "keperluan" TEXT NOT NULL,
    "status" "status_permohonan_surat" NOT NULL DEFAULT 'MENUNGGU',
    "catatan_admin" TEXT,
    "file_surat" TEXT,
    "dibuat_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbarui_pada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permohonan_surat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengaduan" (
    "id" UUID NOT NULL,
    "pengguna_id" UUID NOT NULL,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "lokasi" TEXT,
    "foto" TEXT,
    "status" "status_pengaduan" NOT NULL DEFAULT 'MENUNGGU',
    "tanggapan_admin" TEXT,
    "dibuat_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbarui_pada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengaduan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "informasi_desa" (
    "id" UUID NOT NULL,
    "pengguna_id" UUID NOT NULL,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "gambar" TEXT,
    "tanggal_terbit" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status_publikasi" BOOLEAN NOT NULL DEFAULT true,
    "dibuat_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbarui_pada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "informasi_desa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permohonan_ambulans" (
    "id" UUID NOT NULL,
    "pengguna_id" UUID NOT NULL,
    "nama_pemohon" TEXT NOT NULL,
    "nomor_hp" TEXT NOT NULL,
    "alamat_jemput" TEXT NOT NULL,
    "alamat_tujuan" TEXT,
    "jenis_keperluan" TEXT NOT NULL,
    "keterangan" TEXT,
    "status" "status_permohonan_ambulans" NOT NULL DEFAULT 'MENUNGGU',
    "dibuat_pada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "diperbarui_pada" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permohonan_ambulans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_email_key" ON "pengguna"("email");

-- CreateIndex
CREATE UNIQUE INDEX "data_warga_pengguna_id_key" ON "data_warga"("pengguna_id");

-- CreateIndex
CREATE UNIQUE INDEX "data_warga_nik_key" ON "data_warga"("nik");

-- AddForeignKey
ALTER TABLE "data_warga" ADD CONSTRAINT "data_warga_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permohonan_surat" ADD CONSTRAINT "permohonan_surat_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pengaduan" ADD CONSTRAINT "pengaduan_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "informasi_desa" ADD CONSTRAINT "informasi_desa_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permohonan_ambulans" ADD CONSTRAINT "permohonan_ambulans_pengguna_id_fkey" FOREIGN KEY ("pengguna_id") REFERENCES "pengguna"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
