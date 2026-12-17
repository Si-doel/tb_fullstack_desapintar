import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const VARIANTS = {
  primary: { colors: ["#092B55", "#104D91", "#1769C2"], text: "#FFFFFF" },
  secondary: { colors: ["#EAF4FF", "#CFE5FF"], text: "#104D91" },
  danger: { colors: ["#FFF0F0", "#FFF0F0"], text: "#C93C3C" },
} as const;

type Props = {
  title: string;
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  variant?: keyof typeof VARIANTS;
  onPress: () => void;
};

export default function CustomButton({
  title,
  icon,
  variant = "primary",
  onPress,
}: Props) {
  const { colors, text } = VARIANTS[variant];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.button, variant === "danger" && styles.danger]}
      >
        {icon && <MaterialCommunityIcons name={icon} size={18} color={text} />}
        <Text style={[styles.text, { color: text }]}>{title}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { borderRadius: 14, overflow: "hidden", marginBottom: 12 },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  danger: { borderWidth: 1.5, borderColor: "#F3C4C4" },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  text: { fontWeight: "800", fontSize: 14 },
});
