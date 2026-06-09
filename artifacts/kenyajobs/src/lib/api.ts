export function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem("kenyajobs_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function formatSalary(min?: number | null, max?: number | null): string {
  if (!min && !max) return "Salary not specified";
  const fmt = (n: number) => `KSh ${n.toLocaleString()}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  if (d < 30) return `${Math.floor(d / 7)}w ago`;
  if (d < 365) return `${Math.floor(d / 30)}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

export function statusColor(status: string): string {
  switch (status) {
    case "pending": return "bg-gray-100 text-gray-700";
    case "shortlisted": return "bg-blue-100 text-blue-700";
    case "approved": return "bg-green-100 text-green-700";
    case "rejected": return "bg-red-100 text-red-700";
    case "interview_scheduled": return "bg-amber-100 text-amber-700";
    case "published": return "bg-green-100 text-green-700";
    case "closed": return "bg-gray-100 text-gray-700";
    case "draft": return "bg-yellow-100 text-yellow-700";
    case "active": return "bg-green-100 text-green-700";
    case "suspended": return "bg-red-100 text-red-700";
    default: return "bg-gray-100 text-gray-700";
  }
}
