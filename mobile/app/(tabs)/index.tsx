import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "@/constants/api";

const COLORS = {
  navy: "#092B55",
  blue: "#1769C2",
  accent: "#36A3F5",
  background: "#F3F7FC",
  white: "#FFFFFF",
  text: "#1C2D43",
  muted: "#8290A3",
};

const services = [
  {
    title: "Layanan Surat",
    description: "Ajukan surat kebutuhanmu",
    icon: "file-document-outline",
    color: "#E5F0FF",
    iconColor: "#1769C2",
  },
  {
    title: "Pengaduan",
    description: "Sampaikan laporan",
    icon: "message-text-outline",
    color: "#E4F7EF",
    iconColor: "#15966B",
  },
  {
    title: "Informasi Desa",
    description: "Berita dan kegiatan",
    icon: "newspaper-variant-outline",
    color: "#FFF0DF",
    iconColor: "#D88B35",
  },
  {
    title: "Ambulans Desa",
    description: "Permohonan bantuan",
    icon: "ambulance",
    color: "#FFE9E9",
    iconColor: "#DC5353",
  },
];

export default function HomeScreen() {
  const [nama, setNama] = useState("Warga");

  useFocusEffect(
    useCallback(() => {
      const ambilPengguna = async () => {
        const token = await AsyncStorage.getItem("token");
        if (!token) {
          router.replace("/login");
          return;
        }

        try {
          // const response = await fetch("http://localhost:3000/api/auth/me", {
          const response = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.status === 401) {
            await AsyncStorage.removeItem("token");
            router.replace("/login");
            return;
          }

          const result = await response.json();
          if (result.success) setNama(result.data.pengguna.nama);
        } catch (error) {
          console.log(error);
        }
      };

      ambilPengguna();
    }, []),
  );
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      {/* <StatusBar barStyle="light-content" backgroundColor={COLORS.navy} /> */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER DAN HERO */}
        <LinearGradient
          colors={["#092B55", "#104D91", "#1769C2"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.topBar}>
            <View style={styles.brandContainer}>
              <View style={styles.logo}>
                <MaterialCommunityIcons
                  name="home-city-outline"
                  size={24}
                  color={COLORS.blue}
                />
              </View>

              <View>
                <Text style={styles.brand}>BaleDesa.</Text>
                <Text style={styles.brandSubtitle}>MEKARWANGI</Text>
              </View>
            </View>

            <Pressable style={styles.notificationButton}>
              <MaterialCommunityIcons
                name="bell-outline"
                size={22}
                color={COLORS.white}
              />
              <View style={styles.notificationDot} />
            </Pressable>
          </View>

          <View style={styles.greeting}>
            <Text style={styles.greetingLabel}>SELAMAT DATANG DI BALEDESA</Text>

            {/* <Text style={styles.greetingTitle}>Halo, Warga!</Text> */}
            <Text style={styles.greetingTitle}>Halo, {nama}!</Text>

            <Text style={styles.greetingDescription}>
              Pelayanan desa lebih mudah, cepat, dan dekat.
            </Text>
          </View>

          {/* HERO CARD */}
          <View style={styles.heroCard}>
            <View style={styles.heroText}>
              <Text style={styles.heroLabel}>LAYANAN DIGITAL</Text>

              <Text style={styles.heroTitle}>Desa dalam satu genggaman.</Text>

              <Text style={styles.heroDescription}>
                Urus kebutuhan desa dengan lebih praktis.
              </Text>

              <View style={styles.heroAction}>
                <Text style={styles.heroActionText}>Jelajahi layanan</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={16}
                  color={COLORS.white}
                />
              </View>
            </View>

            <View style={styles.heroIllustration}>
              <MaterialCommunityIcons
                name="home-city"
                size={65}
                color="#D6E9FF"
              />
              <MaterialCommunityIcons
                name="check-circle"
                size={23}
                color="#FFFFFF"
                style={styles.heroCheck}
              />
            </View>
          </View>
        </LinearGradient>

        {/* KONTEN UTAMA */}
        <View style={styles.content}>
          {/* LAYANAN */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Layanan Utama</Text>
              <Text style={styles.sectionSubtitle}>
                Pilih layanan yang kamu butuhkan
              </Text>
            </View>

            <Pressable>
              <Text style={styles.seeAll}>Lihat semua</Text>
            </Pressable>
          </View>

          <View style={styles.serviceGrid}>
            {services.map((service) => (
              <Pressable
                key={service.title}
                style={({ pressed }) => [
                  styles.serviceCard,
                  pressed && styles.pressed,
                ]}
                onPress={() => {}}
              >
                <View
                  style={[
                    styles.serviceIcon,
                    { backgroundColor: service.color },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={service.icon as any}
                    size={27}
                    color={service.iconColor}
                  />
                </View>

                <Text style={styles.serviceTitle}>{service.title}</Text>

                <Text style={styles.serviceDescription}>
                  {service.description}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* INFORMASI DESA */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Kabar Desa</Text>
              <Text style={styles.sectionSubtitle}>
                Informasi terbaru dari desa
              </Text>
            </View>

            <Pressable>
              <Text style={styles.seeAll}>Lihat semua</Text>
            </Pressable>
          </View>

          <Pressable style={styles.newsCard}>
            <LinearGradient
              colors={["#D9EAFE", "#B9D8F8"]}
              style={styles.newsImage}
            >
              <MaterialCommunityIcons
                name="home-group"
                size={55}
                color={COLORS.blue}
              />
              <View style={styles.newsImageBadge}>
                <Text style={styles.newsImageBadgeText}>MEKARWANGI</Text>
              </View>
            </LinearGradient>

            <View style={styles.newsContent}>
              <Text style={styles.newsCategory}>PENGUMUMAN DESA</Text>

              <Text style={styles.newsTitle}>
                Informasi dan Kegiatan Terbaru Desa Mekarwangi
              </Text>

              <Text style={styles.newsDescription}>
                Dapatkan kabar terbaru mengenai kegiatan dan pengumuman dari
                pemerintah desa.
              </Text>

              <View style={styles.newsFooter}>
                <Text style={styles.newsDate}>Informasi Desa</Text>

                <MaterialCommunityIcons
                  name="arrow-right"
                  size={18}
                  color={COLORS.blue}
                />
              </View>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 25,
  },
  header: {
    paddingTop: 55,
    paddingHorizontal: 22,
    paddingBottom: 27,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  brand: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  brandSubtitle: {
    color: "#B9D8FF",
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 2,
  },
  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#FF7979",
  },
  greeting: {
    marginTop: 28,
    marginBottom: 22,
  },
  greetingLabel: {
    fontSize: 10,
    color: "#B9D8FF",
    fontWeight: "700",
    letterSpacing: 1,
  },
  greetingTitle: {
    fontSize: 27,
    fontWeight: "800",
    color: COLORS.white,
    marginTop: 7,
  },
  greetingDescription: {
    fontSize: 12,
    color: "#D7E8FA",
    marginTop: 7,
  },
  heroCard: {
    backgroundColor: COLORS.blue,
    borderRadius: 19,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  heroText: {
    flex: 1,
    paddingRight: 5,
  },
  heroLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#C9E3FF",
    letterSpacing: 1,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 23,
    marginTop: 7,
  },
  heroDescription: {
    color: "#DCEBFF",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },
  heroAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 13,
  },
  heroActionText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "700",
  },
  heroIllustration: {
    width: 85,
    height: 85,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.13)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 5,
  },
  heroCheck: {
    position: "absolute",
    bottom: 7,
    right: 7,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
  },
  seeAll: {
    color: COLORS.blue,
    fontSize: 11,
    fontWeight: "700",
  },
  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  serviceCard: {
    width: "48.3%",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    minHeight: 137,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: "#EDF1F6",
    elevation: 2,
    shadowColor: "#17365D",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  serviceIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 13,
  },
  serviceTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.text,
  },
  serviceDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  newsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#EDF1F6",
    elevation: 2,
    shadowColor: "#17365D",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    marginBottom: 15,
  },
  newsImage: {
    height: 125,
    justifyContent: "center",
    alignItems: "center",
  },
  newsImageBadge: {
    position: "absolute",
    bottom: 10,
    right: 12,
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  newsImageBadgeText: {
    color: COLORS.blue,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  newsContent: {
    padding: 15,
  },
  newsCategory: {
    color: COLORS.blue,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  newsTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
    marginTop: 7,
  },
  newsDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
  newsFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  newsDate: {
    color: COLORS.muted,
    fontSize: 10,
  },
});
