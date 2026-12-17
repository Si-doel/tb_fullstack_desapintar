import "dotenv/config";
import prisma from "./config/prisma.js";

async function testConnection() {
  try {
    await prisma.$connect();

    console.log("Berhasil terhubung ke Supabase PostgreSQL!");
  } catch (error) {
    console.error("Koneksi database gagal:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
