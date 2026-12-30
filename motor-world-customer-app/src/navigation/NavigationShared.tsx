import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

/**
 * Shared screen props for Stack, Bottom Tab, and Side Drawer navigation.
 * Pair with @react-navigation/native-stack, @react-navigation/bottom-tabs,
 * and @react-navigation/drawer in production builds.
 */
export interface CustomerScreenProps {
  token: string;
  user: any;
  theme: any;
  lang: "en" | "ta" | "hi";
  onLogout: () => void;
  onSelectJob?: (job: any) => void;
  onRefresh?: () => void;
}

export function ScreenHeader({
  title,
  primaryColor = "#13293d",
  onOpenDrawer,
  onBack,
}: {
  title: string;
  primaryColor?: string;
  onOpenDrawer?: () => void;
  onBack?: () => void;
}) {
  return (
    <View style={[styles.header, { backgroundColor: primaryColor }]}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
          <Text style={styles.iconText}>←</Text>
        </TouchableOpacity>
      ) : onOpenDrawer ? (
        <TouchableOpacity onPress={onOpenDrawer} style={styles.iconBtn}>
          <Text style={styles.iconText}>☰</Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  iconBtn: { padding: 4 },
  iconText: { color: "#fff", fontSize: 20, fontWeight: "700" },
  title: { color: "#fff", fontSize: 18, fontWeight: "700" },
});
