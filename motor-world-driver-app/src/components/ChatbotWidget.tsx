import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export function ChatbotWidget({ title = "Assistant", accent = "#e85d4a" }: { title?: string; accent?: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ from: "bot" | "user"; text: string }[]>([
    { from: "bot", text: "Hi! Ask me about job status, purchase orders, or support." },
  ]);

  const send = () => {
    if (!input.trim()) return;
    const q = input.trim();
    setMessages((prev) => [
      ...prev,
      { from: "user", text: q },
      { from: "bot", text: `Thanks for asking about "${q}". Our workshop support team is ready to assist.` },
    ]);
    setInput("");
  };

  if (!open) {
    return (
      <TouchableOpacity style={[styles.fab, { backgroundColor: accent }]} onPress={() => setOpen(true)}>
        <Text style={styles.fabText}>{title}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.panel}>
      <View style={[styles.header, { backgroundColor: accent }]}>
        <Text style={styles.headerText}>{title}</Text>
        <TouchableOpacity onPress={() => setOpen(false)}>
          <Text style={styles.headerText}>✕</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        {messages.slice(-4).map((m, i) => (
          <Text key={i} style={m.from === "user" ? styles.userMsg : styles.botMsg}>{m.text}</Text>
        ))}
      </View>
      <View style={styles.row}>
        <TextInput style={styles.input} value={input} onChangeText={setInput} placeholder="Type message..." />
        <TouchableOpacity style={[styles.sendBtn, { backgroundColor: accent }]} onPress={send}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: { position: "absolute", right: 16, bottom: 20, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 24, elevation: 4 },
  fabText: { color: "#fff", fontWeight: "700" },
  panel: { position: "absolute", right: 16, bottom: 20, width: 300, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0", elevation: 6, overflow: "hidden" },
  header: { flexDirection: "row", justifyContent: "space-between", padding: 12 },
  headerText: { color: "#fff", fontWeight: "700" },
  body: { padding: 10, gap: 6, maxHeight: 180 },
  botMsg: { backgroundColor: "#f1f5f9", padding: 8, borderRadius: 8, fontSize: 13 },
  userMsg: { backgroundColor: "#dbeafe", padding: 8, borderRadius: 8, fontSize: 13, alignSelf: "flex-end" },
  row: { flexDirection: "row", padding: 8, borderTopWidth: 1, borderColor: "#e2e8f0", gap: 6 },
  input: { flex: 1, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6, paddingHorizontal: 8, paddingVertical: 6 },
  sendBtn: { paddingHorizontal: 12, justifyContent: "center", borderRadius: 6 },
  sendText: { color: "#fff", fontWeight: "600" },
});
