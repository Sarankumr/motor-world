import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { customerApi, ReferenceOption, TenantTheme } from "./src/api/client";
import { SupportedLang, t } from "./src/i18n";

type Tab = "JOBS" | "BOOK" | "INVOICES" | "SUPPORT";

export default function App() {
  const [lang, setLang] = useState<SupportedLang>("en");
  const [theme, setTheme] = useState<TenantTheme | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("JOBS");

  const [email, setEmail] = useState("arun.kumar@gmail.com");
  const [password, setPassword] = useState("Password@123");
  const [jobs, setJobs] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [references, setReferences] = useState<ReferenceOption[]>([]);

  const [selectedRef, setSelectedRef] = useState<string>("");
  const [offerLabel, setOfferLabel] = useState("");
  const [offerAmount, setOfferAmount] = useState("");
  const [creditRef, setCreditRef] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [complaint, setComplaint] = useState("");

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<string[]>(["Hi! Ask about your job card or invoice."]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    customerApi.getTheme().then(setTheme).catch((e) => setError(e.message));
  }, []);

  const loadAllFromBackend = async (jwt: string) => {
    const [jobList, refList, invList] = await Promise.all([
      customerApi.getJobs(jwt),
      customerApi.getReferenceOptions(jwt),
      customerApi.getInvoices(jwt),
    ]);
    setJobs(jobList);
    setReferences(refList);
    setInvoices(invList);
    if (refList[0] && !selectedRef) setSelectedRef(refList[0].id);
  };

  const handleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await customerApi.login(email, password);
      setToken(res.token);
      setUser(res.user);
      await loadAllFromBackend(res.token);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const submitBooking = async () => {
    if (!token || !complaint.trim()) return;
    try {
      setLoading(true);
      setError(null);
      await customerApi.createJob(token, {
        customer_name: user?.name || "Customer",
        customer_phone: user?.phone || "+91 98765 43210",
        vehicle_registration: "TN 09 AB 1234",
        vehicle_make_model: "Hyundai Creta",
        service_type: "Periodic service",
        complaint,
        reference_option_id: selectedRef || undefined,
        offer_label: offerLabel || undefined,
        offer_amount: Number(offerAmount) || 0,
        credit_reference: creditRef || undefined,
        credit_amount: Number(creditAmount) || 0,
      });
      setComplaint("");
      setOfferLabel("");
      setOfferAmount("");
      setCreditRef("");
      setCreditAmount("");
      await loadAllFromBackend(token);
      setTab("JOBS");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    setChatLog((prev) => [...prev, `You: ${chatInput}`, `Bot: Checking "${chatInput}" with workshop support.`]);
    setChatInput("");
  };

  const primary = theme?.primary_color || "#13293d";
  const accent = theme?.secondary_color || "#e85d4a";

  if (!token) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme?.accent_color || "#f4f1ea" }]}>
        <StatusBar style="dark" />
        <View style={styles.card}>
          <Text style={[styles.title, { color: primary }]}>{theme?.app_title || t(lang, "appTitle")}</Text>
          <Text style={styles.subtitle}>All data loaded live from backend PostgreSQL DB</Text>
          <View style={styles.langRow}>
            {(["en", "ta", "hi"] as SupportedLang[]).map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.langPill, lang === l && { backgroundColor: primary }]}
                onPress={() => setLang(l)}
              >
                <Text style={[styles.langText, lang === l && { color: "#fff" }]}>{l.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" />
          <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
          <TouchableOpacity style={[styles.button, { backgroundColor: accent }]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t(lang, "login")}</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { backgroundColor: primary }]}>
        <Text style={styles.headerTitle}>{theme?.app_title || t(lang, "appTitle")}</Text>
        <Text style={styles.headerSub}>{user?.name} ({user?.role})</Text>
      </View>

      <ScrollView style={styles.content}>
        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        {tab === "JOBS" && (
          <View>
            <Text style={styles.sectionTitle}>{t(lang, "tabJobs")} ({jobs.length})</Text>
            {jobs.map((job) => (
              <View key={job.id} style={styles.listCard}>
                <Text style={styles.itemTitle}>{job.job_no} · {job.status}</Text>
                <Text style={styles.itemSub}>{job.vehicle_name} ({job.vehicle_registration})</Text>
                {job.reference_label ? <Text style={styles.itemSub}>{t(lang, "reference")}: {job.reference_label}</Text> : null}
                <Text style={styles.itemSub}>
                  Estimate: {theme?.currency_symbol}{job.estimate_amount} | {t(lang, "offer")}: -{theme?.currency_symbol}{job.offer_amount} | {t(lang, "credit")}: -{theme?.currency_symbol}{job.credit_amount}
                </Text>
              </View>
            ))}
          </View>
        )}

        {tab === "BOOK" && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{t(lang, "tabBook")}</Text>
            <Text style={styles.label}>{t(lang, "reference")} (from backend DB)</Text>
            <View style={styles.refWrap}>
              {references.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={[styles.refPill, selectedRef === r.id && { backgroundColor: primary }]}
                  onPress={() => setSelectedRef(r.id)}
                >
                  <Text style={[styles.refText, selectedRef === r.id && { color: "#fff" }]}>{r.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.input} value={complaint} onChangeText={setComplaint} placeholder="Service complaint / request" />
            <TextInput style={styles.input} value={offerLabel} onChangeText={setOfferLabel} placeholder="Offer label (manual entry)" />
            <TextInput style={styles.input} value={offerAmount} onChangeText={setOfferAmount} placeholder="Offer amount" keyboardType="numeric" />
            <TextInput style={styles.input} value={creditRef} onChangeText={setCreditRef} placeholder="Credit reference (manual entry)" />
            <TextInput style={styles.input} value={creditAmount} onChangeText={setCreditAmount} placeholder="Credit amount" keyboardType="numeric" />
            <TouchableOpacity style={[styles.button, { backgroundColor: accent }]} onPress={submitBooking} disabled={loading}>
              <Text style={styles.buttonText}>{loading ? "Saving..." : "Submit Booking"}</Text>
            </TouchableOpacity>
          </View>
        )}

        {tab === "INVOICES" && (
          <View>
            <Text style={styles.sectionTitle}>{t(lang, "tabInvoices")} ({invoices.length})</Text>
            {invoices.length === 0 ? <Text style={styles.empty}>No invoices generated yet.</Text> : null}
            {invoices.map((inv) => (
              <View key={inv.id} style={styles.listCard}>
                <Text style={styles.itemTitle}>{inv.invoice_number} · {inv.status}</Text>
                <Text style={styles.itemSub}>Job: {inv.job_no}</Text>
                <Text style={styles.itemSub}>Total: {theme?.currency_symbol}{inv.total_amount} (Paid: {theme?.currency_symbol}{inv.paid_amount})</Text>
              </View>
            ))}
          </View>
        )}

        {tab === "SUPPORT" && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{t(lang, "supportTitle")}</Text>
            <Text style={styles.label}>{t(lang, "language")}</Text>
            <View style={styles.langRow}>
              {(["en", "ta", "hi"] as SupportedLang[]).map((l) => (
                <TouchableOpacity
                  key={l}
                  style={[styles.langPill, lang === l && { backgroundColor: primary }]}
                  onPress={() => setLang(l)}
                >
                  <Text style={[styles.langText, lang === l && { color: "#fff" }]}>{l.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.button, { backgroundColor: primary, marginTop: 12 }]} onPress={() => setChatOpen(!chatOpen)}>
              <Text style={styles.buttonText}>{chatOpen ? "Close Chatbot" : "Open Support Chatbot"}</Text>
            </TouchableOpacity>
            {chatOpen && (
              <View style={styles.chatBox}>
                {chatLog.map((line, i) => (
                  <Text key={i} style={styles.chatLine}>{line}</Text>
                ))}
                <View style={styles.chatRow}>
                  <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} value={chatInput} onChangeText={setChatInput} placeholder="Ask a question..." />
                  <TouchableOpacity style={[styles.chatSend, { backgroundColor: accent }]} onPress={sendChat}>
                    <Text style={styles.buttonText}>Send</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            <TouchableOpacity style={[styles.button, { backgroundColor: "#64748b", marginTop: 16 }]} onPress={() => setToken(null)}>
              <Text style={styles.buttonText}>{t(lang, "logout")}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(["JOBS", "BOOK", "INVOICES", "SUPPORT"] as Tab[]).map((k) => (
          <TouchableOpacity key={k} style={styles.tabBtn} onPress={() => setTab(k)}>
            <Text style={[styles.tabText, tab === k && { color: accent, fontWeight: "700" }]}>
              {k === "JOBS" ? t(lang, "tabJobs") : k === "BOOK" ? t(lang, "tabBook") : k === "INVOICES" ? t(lang, "tabInvoices") : t(lang, "tabSupport")}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: { padding: 16 },
  headerTitle: { color: "#fff", fontSize: 19, fontWeight: "700" },
  headerSub: { color: "#e2e8f0", marginTop: 2 },
  content: { flex: 1 },
  card: { margin: 16, padding: 16, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 4 },
  subtitle: { color: "#64748b", marginBottom: 12 },
  error: { color: "#dc2626", marginBottom: 10 },
  errorBox: { margin: 16, color: "#dc2626", backgroundColor: "#fee2e2", padding: 10, borderRadius: 8 },
  sectionTitle: { fontSize: 16, fontWeight: "700", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  empty: { paddingHorizontal: 16, color: "#64748b" },
  label: { fontSize: 13, color: "#475569", marginBottom: 6 },
  langRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  langPill: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  langText: { fontSize: 12, fontWeight: "600", color: "#334155" },
  refWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 },
  refPill: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 },
  refText: { fontSize: 12, color: "#334155" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 10, marginBottom: 10 },
  button: { padding: 13, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "600" },
  listCard: { marginHorizontal: 16, marginTop: 8, padding: 14, backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  itemTitle: { fontSize: 15, fontWeight: "700" },
  itemSub: { color: "#475569", marginTop: 4 },
  tabBar: { flexDirection: "row", borderTopWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#fff", paddingVertical: 10 },
  tabBtn: { flex: 1, alignItems: "center" },
  tabText: { fontSize: 12, color: "#64748b" },
  chatBox: { marginTop: 12, padding: 10, backgroundColor: "#f1f5f9", borderRadius: 8 },
  chatLine: { fontSize: 13, marginBottom: 6 },
  chatRow: { flexDirection: "row", gap: 6, marginTop: 6 },
  chatSend: { paddingHorizontal: 12, justifyContent: "center", borderRadius: 8 },
});
