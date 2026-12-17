import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "@/constants/api";
import CustomButton from "@/components/custom_button";

const KOLOM = [
  { key: "nama", label: "Nama" },
  { key: "email", label: "Email" },
  { key: "nik", label: "NIK" },
  { key: "nomorHp", label: "Nomor HP" },
  { key: "alamat", label: "Alamat" },
  { key: "tempatLahir", label: "Tempat lahir" },
  { key: "tanggalLahir", label: "Tanggal lahir (YYYY-MM-DD)" },
] as const;

const WARGA_KOSONG = {
  nik: "",
  nomorHp: "",
  alamat: "",
  tempatLahir: "",
  tanggalLahir: "",
  jenisKelamin: "",
};

const rapikan = (p: any) => ({
  nik: p?.nik || "",
  nomorHp: p?.nomorHp || "",
  alamat: p?.alamat || "",
  tempatLahir: p?.tempatLahir || "",
  tanggalLahir: p?.tanggalLahir?.slice(0, 10) || "",
  jenisKelamin: p?.jenisKelamin || "",
});

export default function ProfilScreen() {
  const [user, setUser] = useState({ nama: "", email: "", peran: "" });
  const [warga, setWarga] = useState(WARGA_KOSONG);
  const [form, setForm] = useState({ nama: "", email: "", ...WARGA_KOSONG });
  const [passwordBaru, setPasswordBaru] = useState("");
  const [passwordLama, setPasswordLama] = useState("");
  const [edit, setEdit] = useState(false);
  const [pesan, setPesan] = useState("");

  const keluar = async () => {
    await AsyncStorage.removeItem("token");
    router.replace("/login");
  };

  useFocusEffect(
    useCallback(() => {
      const ambilData = async () => {
        const token = await AsyncStorage.getItem("token");
        if (!token) return router.replace("/login");

        try {
          const headers = { Authorization: `Bearer ${token}` };
          const resUser = await fetch(`${API_URL}/auth/me`, { headers });
          if (resUser.status === 401) return keluar();

          const dataUser = await resUser.json();
          if (dataUser.success) setUser(dataUser.data.pengguna);

          const resWarga = await fetch(`${API_URL}/profil`, { headers });
          const dataWarga = await resWarga.json();
          if (dataWarga.success) setWarga(rapikan(dataWarga.data.profil));
        } catch (error) {
          console.log(error);
          setPesan("Tidak bisa terhubung ke server.");
        }
      };
      ambilData();
    }, []),
  );

  const mulaiEdit = () => {
    setForm({ nama: user.nama, email: user.email, ...warga });
    setPasswordBaru("");
    setPasswordLama("");
    setPesan("");
    setEdit(!edit);
  };

  const simpan = async () => {
    const { nama, email, ...dataDiri } = form;
    const akunBerubah =
      nama.trim() !== user.nama ||
      email.trim().toLowerCase() !== user.email ||
      passwordBaru !== "";

    if (akunBerubah && !passwordLama) {
      setPesan("Isi password saat ini untuk mengubah akun.");
      return;
    }

    setPesan("Menyimpan...");

    try {
      const token = await AsyncStorage.getItem("token");
      const kirim = async (path: string, body: object) => {
        const response = await fetch(`${API_URL}${path}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        });
        if (response.status === 401) await keluar();
        return response.json();
      };

      if (akunBerubah) {
        const akun = await kirim("/auth/me", {
          nama,
          email,
          passwordLama,
          passwordBaru,
        });
        if (!akun.success) return setPesan(akun.message);
        setUser(akun.data.pengguna);
        setPasswordBaru("");
        setPasswordLama("");
      }

      const profil = await kirim("/profil", {
        ...dataDiri,
        jenisKelamin: dataDiri.jenisKelamin || null,
      });
      if (!profil.success) {
        return setPesan(
          akunBerubah
            ? `Akun tersimpan, data diri gagal: ${profil.message}`
            : profil.message,
        );
      }

      setWarga(rapikan(profil.data.profil));
      setEdit(false);
      setPesan("Profil berhasil disimpan.");
    } catch (error) {
      console.log(error);
      setPesan("Tidak bisa terhubung ke server.");
    }
  };

  const tampil = (key: (typeof KOLOM)[number]["key"]) => {
    if (key === "nama" || key === "email") return user[key];
    if (key === "nik" && warga.nik) {
      return `${warga.nik.slice(0, 4)}********${warga.nik.slice(-4)}`;
    }
    return warga[key] || "-";
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <LinearGradient colors={["#092B55", "#1769C2"]} style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.initial}>
            {user.nama.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user.nama || "Memuat..."}</Text>
        <Text style={styles.role}>{user.peran}</Text>
      </LinearGradient>

      <View style={styles.card}>
        {KOLOM.map((k) => (
          <View key={k.key}>
            <Text style={styles.label}>{k.label}</Text>
            {edit ? (
              <TextInput
                style={styles.input}
                value={form[k.key]}
                onChangeText={(v) => setForm({ ...form, [k.key]: v })}
                autoCapitalize={k.key === "email" ? "none" : "sentences"}
              />
            ) : (
              <Text style={styles.value}>{tampil(k.key)}</Text>
            )}
          </View>
        ))}

        <Text style={styles.label}>Jenis kelamin</Text>
        {edit ? (
          <View style={styles.row}>
            {["LAKI_LAKI", "PEREMPUAN"].map((jk) => (
              <Pressable
                key={jk}
                onPress={() => setForm({ ...form, jenisKelamin: jk })}
                style={[
                  styles.input,
                  { flex: 1, alignItems: "center" },
                  form.jenisKelamin === jk && { backgroundColor: "#CFE5FF" },
                ]}
              >
                <Text>{jk === "LAKI_LAKI" ? "Laki-laki" : "Perempuan"}</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <Text style={styles.value}>
            {warga.jenisKelamin.replace("_", "-") || "-"}
          </Text>
        )}

        {edit && (
          <View>
            <Text style={styles.label}>Password baru (boleh kosong)</Text>
            <TextInput
              style={styles.input}
              value={passwordBaru}
              onChangeText={setPasswordBaru}
              secureTextEntry
            />
            <Text style={styles.label}>
              Password saat ini (jika mengubah nama, email, atau password)
            </Text>
            <TextInput
              style={styles.input}
              value={passwordLama}
              onChangeText={setPasswordLama}
              secureTextEntry
            />
          </View>
        )}
      </View>

      {pesan ? <Text style={styles.pesan}>{pesan}</Text> : null}

      <View style={{ marginHorizontal: 20 }}>
        {edit && (
          <CustomButton
            title="Simpan"
            icon="content-save-outline"
            onPress={simpan}
          />
        )}
        <CustomButton
          title={edit ? "Batal" : "Edit Profil"}
          icon={edit ? "close" : "pencil-outline"}
          variant={edit ? "secondary" : "primary"}
          onPress={mulaiEdit}
        />
        <CustomButton
          title="Keluar"
          icon="logout"
          variant="danger"
          onPress={keluar}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F7FC" },
  header: {
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  initial: { fontSize: 36, fontWeight: "800", color: "#1769C2" },
  name: { fontSize: 20, fontWeight: "800", color: "#FFFFFF", marginTop: 12 },
  role: { fontSize: 11, color: "#B9D8FF", marginTop: 4, letterSpacing: 1 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 18,
    margin: 20,
  },
  label: { fontSize: 11, color: "#8290A3" },
  value: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1C2D43",
    marginTop: 4,
    marginBottom: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#DCE4EE",
    borderRadius: 10,
    padding: 11,
    marginTop: 4,
    marginBottom: 14,
  },
  row: { flexDirection: "row", gap: 10 },
  pesan: {
    textAlign: "center",
    color: "#1769C2",
    marginBottom: 12,
    marginHorizontal: 20,
  },
});
