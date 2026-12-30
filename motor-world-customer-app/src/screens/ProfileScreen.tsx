import React from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from "react-native";

export function ProfileScreen({ user, onLogout }: { user: any; onLogout: () => void }) {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{user?.name || "Customer"}</Text>
        <Text style={styles.row}>Email: {user?.email}</Text>
        <Text style={styles.row}>Phone: {user?.phone}</Text>
        <Text style={styles.row}>Role: {user?.role}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  card: { margin: 16, padding: 16, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  row: { marginTop: 6, color: "#334155", fontSize: 14 },
  logoutBtn: { marginTop: 18, backgroundColor: "#64748b", padding: 12, borderRadius: 8, alignItems: "center" },
  logoutText: { color: "#fff", fontWeight: "600" },
});
