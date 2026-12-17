import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Stack, router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "@/constants/api";
import CustomButton from "@/components/custom_button";
import AuthHeader from "@/components/auth_header";
// const API_URL = "http://localhost:3000/api/auth";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  // const handleLogin = () => {
  //   if (!email.trim() || !password) {
  //     setMessage("Email dan password wajib diisi.");
  //     return;
  //   }
  //   setMessage("Form sudah terisi. API belum disambungkan.");
  // };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setMessage("Email dan password wajib diisi.");
      return;
    }

    setMessage("Memproses...");

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Login gagal.");
        return;
      }

      // setMessage(`Login berhasil. Halo, ${result.data.pengguna.nama}!`);
      await AsyncStorage.setItem("token", result.data.token);
      router.replace("/");
    } catch (error) {
      console.log(error);
      setMessage("Tidak bisa terhubung ke server.");
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <AuthHeader subtitle="Masuk untuk melanjutkan" />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="nama@email.com"
        placeholderTextColor="#8290A3"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Masukkan password"
        placeholderTextColor="#8290A3"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <CustomButton title="Masuk" icon="login" onPress={handleLogin} />

      <Pressable onPress={() => router.push("/register")}>
        <Text style={{ textAlign: "center", marginTop: 18, color: "#1769C2" }}>
          Belum punya akun? Daftar
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F3F7FC",
  },
  brand: { fontSize: 30, fontWeight: "800", color: "#092B55" },
  subtitle: { fontSize: 13, color: "#8290A3", marginTop: 4, marginBottom: 28 },
  label: { fontSize: 12, fontWeight: "700", color: "#1C2D43", marginBottom: 6 },
  input: {
    backgroundColor: "#FFFFFF",
    color: "#1C2D43",
    borderWidth: 1,
    borderColor: "#DCE4EE",
    borderRadius: 12,
    padding: 13,
    marginBottom: 15,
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
