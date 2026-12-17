import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Stack, router } from "expo-router";
import { API_URL } from "@/constants/api";
import CustomButton from "@/components/custom_button";
import AuthHeader from "@/components/auth_header";

const KOLOM = [
  { key: "nama", label: "Nama lengkap" },
  { key: "email", label: "Email", keyboardType: "email-address" },
  { key: "password", label: "Password (min. 8 karakter)", secure: true },
  { key: "nik", label: "NIK (16 digit)", keyboardType: "number-pad" },
  { key: "nomorHp", label: "Nomor HP", keyboardType: "phone-pad" },
  { key: "alamat", label: "Alamat" },
  { key: "tempatLahir", label: "Tempat lahir" },
  { key: "tanggalLahir", label: "Tanggal lahir (YYYY-MM-DD)" },
] as const;

export default function RegisterScreen() {
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    nik: "",
    nomorHp: "",
    alamat: "",
    tempatLahir: "",
    tanggalLahir: "",
    jenisKelamin: "",
  });
  const [message, setMessage] = useState("");

  const ubah = (key: string, value: string) =>
    setForm((lama) => ({ ...lama, [key]: value }));

  const handleRegister = async () => {
    if (Object.values(form).some((v) => !v.trim())) {
      setMessage("Semua data wajib diisi.");
      return;
    }

    setMessage("Memproses...");

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Registrasi gagal.");
        return;
      }

      router.replace("/login");
    } catch (error) {
      console.log(error);
      setMessage("Tidak bisa terhubung ke server.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <AuthHeader subtitle="Daftar akun warga" />

      {KOLOM.map((k) => (
        <TextInput
          key={k.key}
          style={styles.input}
          placeholder={k.label}
          value={form[k.key]}
          onChangeText={(v) => ubah(k.key, v)}
          keyboardType={"keyboardType" in k ? k.keyboardType : "default"}
          secureTextEntry={"secure" in k}
          autoCapitalize={k.key === "email" ? "none" : "sentences"}
        />
      ))}

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
        {[
          ["LAKI_LAKI", "Laki-laki"],
          ["PEREMPUAN", "Perempuan"],
        ].map(([nilai, label]) => (
          <Pressable
            key={nilai}
            onPress={() => ubah("jenisKelamin", nilai)}
            style={[
              styles.input,
              { flex: 1, alignItems: "center", marginBottom: 0 },
              form.jenisKelamin === nilai && { backgroundColor: "#CFE5FF" },
            ]}
          >
            <Text>{label}</Text>
          </Pressable>
        ))}
      </View>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <CustomButton
        title="Daftar"
        icon="account-plus-outline"
        onPress={handleRegister}
      />

      <Pressable onPress={() => router.replace("/login")}>
        <Text style={{ textAlign: "center", marginTop: 18, color: "#1769C2" }}>
          Sudah punya akun? Masuk
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F3F7FC",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#092B55",
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#FFFFFF",
    color: "#1C2D43",
    borderWidth: 1,
    borderColor: "#DCE4EE",
    borderRadius: 12,
    padding: 13,
    marginBottom: 14,
  },
  message: { fontSize: 12, color: "#1769C2", marginBottom: 12 },
  button: {
    backgroundColor: "#1769C2",
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
  },
  buttonText: { color: "#FFFFFF", fontWeight: "800" },
});
