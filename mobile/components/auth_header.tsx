import React from "react";
import { Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function AuthHeader({ subtitle }: { subtitle: string }) {
  return (
    <LinearGradient
      colors={["#092B55", "#104D91", "#1769C2"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <MaterialCommunityIcons name="home-city" size={64} color="#D6E9FF" />
      <Text style={styles.brand}>BaleDesa.</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    borderRadius: 24,
    paddingVertical: 28,
    marginBottom: 24,
  },
  brand: { fontSize: 26, fontWeight: "800", color: "#FFFFFF", marginTop: 8 },
  subtitle: { fontSize: 12, color: "#D7E8FA", marginTop: 4 },
});
