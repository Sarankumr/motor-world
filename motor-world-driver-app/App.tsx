import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";
import { driverApi, TenantTheme } from "./src/api/client";

export default function App() {
  const [theme, setTheme] = useState<TenantTheme | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("vendor@chennaiauto.in");
  const [password, setPassword] = useState("Password@123");
  const [orders, setOrders] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    driverApi.getTheme().then(setTheme).catch((e) => setError(e.message));
  }, []);

  const loadData = async (jwt: string) => {
    const [poList, jobList] = await Promise.all([
      driverApi.getPurchaseOrders(jwt),
      driverApi.getJobs(jwt),
    ]);
    setOrders(poList);
    setJobs(jobList);
  };

  const handleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await driverApi.login(email, password);
      setToken(res.token);
      setUser(res.user);
      await loadData(res.token);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const advancePO = async (poId: string, nextStatus: string) => {
    if (!token) return;
    await driverApi.updatePOStatus(token, poId, nextStatus, `Updated from Driver/Vendor app to ${nextStatus}`);
    await loadData(token);
  };

  const primary = theme?.primary_color || "#13293d";
  const accent = theme?.secondary_color || "#e85d4a";

  if (!token) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme?.accent_color || "#f4f1ea" }]}>
        <StatusBar style="dark" />
        <View style={styles.card}>
          <Text style={[styles.title, { color: primary }]}>{theme?.app_title || "Driver & Vendor App"}</Text>
          <Text style={styles.subtitle}>All data loaded live from backend API</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" />
          <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
          <TouchableOpacity style={[styles.button, { backgroundColor: accent }]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { backgroundColor: primary }]}>
        <Text style={styles.headerTitle}>{theme?.app_title} · Driver & Vendor</Text>
        <Text style={styles.headerSub}>{user?.name} ({user?.role})</Text>
      </View>

      <Text style={styles.sectionTitle}>Vendor Purchase Orders ({orders.length})</Text>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listCard}>
            <Text style={styles.itemTitle}>{item.po_number} · {item.status}</Text>
            <Text style={styles.itemSub}>{item.vendor_name} · {theme?.currency_symbol}{item.total_amount}</Text>
            <View style={styles.row}>
              <TouchableOpacity style={[styles.pill, { backgroundColor: primary }]} onPress={() => advancePO(item.id, "DISPATCHED")}>
                <Text style={styles.pillText}>Dispatch</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.pill, { backgroundColor: accent }]} onPress={() => advancePO(item.id, "DELIVERED_TO_BAY")}>
                <Text style={styles.pillText}>Deliver to Bay</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>Active Workshop Jobs ({jobs.length})</Text>
      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listCard}>
            <Text style={styles.itemTitle}>{item.job_no} · {item.status}</Text>
            <Text style={styles.itemSub}>{item.vehicle_name} ({item.vehicle_registration})</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: { padding: 20 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "700" },
  headerSub: { color: "#e2e8f0", marginTop: 4 },
  card: { margin: 24, padding: 20, backgroundColor: "#fff", borderRadius: 12, elevation: 2 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 4 },
  subtitle: { color: "#64748b", marginBottom: 16 },
  error: { color: "#dc2626", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { padding: 14, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
  sectionTitle: { fontSize: 16, fontWeight: "700", paddingHorizontal: 16, paddingTop: 16 },
  listCard: { marginHorizontal: 16, marginTop: 10, padding: 14, backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  itemTitle: { fontSize: 15, fontWeight: "700" },
  itemSub: { color: "#475569", marginTop: 4 },
  row: { flexDirection: "row", gap: 8, marginTop: 10 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 6 },
  pillText: { color: "#fff", fontSize: 12, fontWeight: "600" },
});
