import { useState } from "react";
import { useListJobs, useAdminUpdateJobStatus, useUpdateJob, getListJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, Search, Star, XCircle, CheckCircle2 } from "lucide-react";
import { statusColor, timeAgo } from "@/lib/api";
import { toast } from "sonner";

export default function AdminJobs() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, isLoading } = useListJobs(
    { search: search || undefined, limit: 100 }
  );

  const jobs = (data?.jobs || []).filter(j => statusFilter === "all" || j.status === statusFilter);

  const updateStatusMutation = useAdminUpdateJobStatus();
  const updateMutation = useUpdateJob();

  const updateStatus = (id: number, status: string) => {
    updateStatusMutation.mutate(
      { id, data: { status: status as any } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
          toast.success(`Job ${status}`);
        },
        onError: () => toast.error("Failed to update job"),
      }
    );
  };

  const toggleFeatured = (id: number, current: boolean) => {
    updateMutation.mutate(
      { id, data: { isFeatured: !current } as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListJobsQueryKey() });
          toast.success(!current ? "Job featured" : "Job unfeatured");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Job Management</h1>
          <p className="text-muted-foreground mt-1">Review, feature, and moderate all job listings</p>
        </div>

        <div className="flex gap-3 mb-6 flex-col sm:flex-row">
          <div className="flex-1 flex items-center gap-2 border border-border rounded-lg px-3 bg-background">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jobs..." className="border-0 focus-visible:ring-0" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["all", "published", "closed", "rejected"].map(s => (
              <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)} className={statusFilter === s ? "bg-primary hover:bg-primary/90" : ""}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : jobs.length === 0 ? (
          <Card><CardContent className="py-12 text-center"><Briefcase className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-30" /><p className="text-muted-foreground">No jobs found</p></CardContent></Card>
        ) : (
          <Card>
            <CardContent className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      {["Title", "Company", "County", "Status", "Featured", "Posted", "Actions"].map(h => (
                        <th key={h} className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {jobs.map(job => (
                      <tr key={job.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-foreground max-w-48">
                          <div className="truncate">{job.title}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{job.companyName}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{job.county}</td>
                        <td className="px-4 py-3">
                          <Badge className={`${statusColor(job.status)} text-xs capitalize`}>{job.status}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => toggleFeatured(job.id, job.isFeatured ?? false)}
                            className={`p-1.5 rounded transition-colors ${job.isFeatured ? "text-accent bg-accent/10" : "text-muted-foreground hover:text-accent hover:bg-accent/10"}`}
                            title={job.isFeatured ? "Unfeature" : "Feature this job"}
                          >
                            <Star className={`w-4 h-4 ${job.isFeatured ? "fill-current" : ""}`} />
                          </button>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{timeAgo(job.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {job.status !== "published" && (
                              <Button size="sm" variant="outline" onClick={() => updateStatus(job.id, "published")} className="text-xs gap-1 text-green-600 border-green-200 hover:bg-green-50">
                                <CheckCircle2 className="w-3 h-3" />Approve
                              </Button>
                            )}
                            {job.status !== "rejected" && (
                              <Button size="sm" variant="outline" onClick={() => updateStatus(job.id, "rejected")} className="text-xs gap-1 text-destructive border-destructive/20 hover:bg-destructive/5">
                                <XCircle className="w-3 h-3" />Reject
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
