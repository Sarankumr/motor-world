import { Job, SEED_JOBS } from "./types";

const KEY = "motor-world-demo-jobs";

export function readJobs(): Job[] {
  if (typeof window === "undefined") return SEED_JOBS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      window.localStorage.setItem(KEY, JSON.stringify(SEED_JOBS));
      return SEED_JOBS;
    }
    return JSON.parse(raw) as Job[];
  } catch {
    return SEED_JOBS;
  }
}

export function writeJobs(jobs: Job[]) {
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(jobs));
}

export function resetJobs() {
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(SEED_JOBS));
}
