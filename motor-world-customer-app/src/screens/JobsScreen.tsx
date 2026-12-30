import React from "react";
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from "react-native";

export function JobsScreen({
  jobs,
  currency = "₹",
  onSelectJob,
}: {
  jobs: any[];
  currency?: string;
  onSelectJob: (job: any) => void;
}) {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>My Job Cards ({jobs.length})</Text>
      {jobs.map((job) => (
        <TouchableOpacity key={job.id} style={styles.card} onPress={() => onSelectJob(job)}>
          <Text style={styles.title}>{job.job_no} · {job.status}</Text>
          <Text style={styles.sub}>{job.vehicle_name} ({job.vehicle_registration})</Text>
          {job.reference_label ? <Text style={styles.sub}>Ref: {job.reference_label}</Text> : null}
          <Text style={styles.sub}>
            Est: {currency}{job.estimate_amount} | Offer: -{currency}{job.offer_amount} | Credit: -{currency}{job.credit_amount}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  heading: { fontSize: 16, fontWeight: "700", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  card: { marginHorizontal: 16, marginTop: 8, padding: 14, backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#e2e8f0" },
  title: { fontSize: 15, fontWeight: "700" },
  sub: { color: "#475569", marginTop: 4 },
});
