import React from "react";
import { ScrollView, View, Text, StyleSheet } from "react-native";

export function JobDetailScreen({ job, currency = "₹" }: { job: any; currency?: string }) {
  if (!job) return <Text style={{ padding: 16 }}>No job selected.</Text>;
  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{job.job_no}</Text>
        <Text style={styles.badge}>{job.status}</Text>
        <Text style={styles.row}>Vehicle: {job.vehicle_name} ({job.vehicle_registration})</Text>
        <Text style={styles.row}>Service: {job.service_type}</Text>
        <Text style={styles.row}>Reference: {job.reference_label || "N/A"}</Text>
        <Text style={styles.row}>Complaint: {job.complaint}</Text>
        <Text style={styles.row}>Estimate: {currency}{job.estimate_amount}</Text>
        <Text style={styles.row}>Manual Offer: -{currency}{job.offer_amount} {job.offer_label ? `(${job.offer_label})` : ""}</Text>
        <Text style={styles.row}>Manual Credit: -{currency}{job.credit_amount} {job.credit_reference ? `(${job.credit_reference})` : ""}</Text>
        <Text style={styles.row}>Invoice: {currency}{job.invoice_amount} | Paid: {currency}{job.paid_amount}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  card: { margin: 16, padding: 16, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0" },
  title: { fontSize: 20, fontWeight: "700" },
  badge: { marginTop: 4, marginBottom: 12, color: "#e85d4a", fontWeight: "700" },
  row: { marginTop: 6, color: "#334155", fontSize: 14 },
});
