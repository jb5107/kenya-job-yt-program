import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAuthHeaders } from "./api";

const BASE = "/api";

async function apiFetch(path: string, opts: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", ...getAuthHeaders(), ...(opts.headers || {}) },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Saved Jobs
export const SAVED_IDS_KEY = ["saved-job-ids"];
export const SAVED_JOBS_KEY = ["saved-jobs"];

export function useSavedJobIds() {
  const token = localStorage.getItem("kenyajobs_token");
  return useQuery<number[]>({
    queryKey: SAVED_IDS_KEY,
    queryFn: () => apiFetch("/jobs/saved/ids"),
    enabled: !!token,
    staleTime: 30_000,
  });
}

export function useSavedJobs() {
  const token = localStorage.getItem("kenyajobs_token");
  return useQuery<any[]>({
    queryKey: SAVED_JOBS_KEY,
    queryFn: () => apiFetch("/jobs/saved"),
    enabled: !!token,
  });
}

export function useSaveJobToggle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: number; saved: boolean }) => {
      if (saved) await apiFetch(`/jobs/${id}/save`, { method: "DELETE" });
      else await apiFetch(`/jobs/${id}/save`, { method: "POST" });
      return !saved;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SAVED_IDS_KEY });
      queryClient.invalidateQueries({ queryKey: SAVED_JOBS_KEY });
    },
  });
}

// Notifications
export const NOTIF_KEY = ["notifications"];

export function useNotifications() {
  const token = localStorage.getItem("kenyajobs_token");
  return useQuery<any[]>({
    queryKey: NOTIF_KEY,
    queryFn: () => apiFetch("/notifications"),
    enabled: !!token,
    refetchInterval: 60_000,
  });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch("/notifications/read", { method: "PATCH" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NOTIF_KEY }),
  });
}

// Salary insights — derived from jobs list
export function useSalaryInsights(category: string) {
  return useQuery({
    queryKey: ["salary-insights", category],
    queryFn: async () => {
      const data = await apiFetch(`/jobs?category=${category}&limit=50`);
      const jobs = data.jobs || [];
      const withSalary = jobs.filter((j: any) => j.salaryMin || j.salaryMax);
      if (!withSalary.length) return null;
      const avgs = withSalary.map((j: any) => ((j.salaryMin || j.salaryMax) + (j.salaryMax || j.salaryMin)) / 2);
      return {
        min: Math.min(...withSalary.map((j: any) => j.salaryMin || j.salaryMax)),
        max: Math.max(...withSalary.map((j: any) => j.salaryMax || j.salaryMin)),
        avg: Math.round(avgs.reduce((a: number, b: number) => a + b, 0) / avgs.length),
        count: withSalary.length,
      };
    },
    enabled: !!category,
    staleTime: 5 * 60_000,
  });
}
