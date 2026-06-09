import { Link } from "wouter";
import { useListEmployerJobs, useUpdateJob, getListEmployerJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Briefcase, MapPin, Users, Eye, Edit2, XCircle } from "lucide-react";
import { statusColor, timeAgo } from "@/lib/api";
import { toast } from "sonner";

export default function EmployerJobs() {
  const queryClient = useQueryClient();
  const { data: jobs, isLoading } = useListEmployerJobs();
  const updateMutation = useUpdateJob();

  const closeJob = (id: number) => {
    updateMutation.mutate(
      { id, data: { status: "closed" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListEmployerJobsQueryKey() });
          toast.success("Job closed");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-secondary">My Job Listings</h1>
            <p className="text-muted-foreground mt-1">Manage your posted vacancies</p>
          </div>
          <Link href="/employer/jobs/new">
            <Button className="bg-primary hover:bg-primary/90 gap-2"><Plus className="w-4 h-4" />Post New Job</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
        ) : jobs?.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-lg font-medium text-muted-foreground">No jobs posted yet</p>
              <Link href="/employer/jobs/new"><Button className="mt-6 bg-primary hover:bg-primary/90">Post Your First Job</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {jobs?.map(job => (
              <Card key={job.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-secondary">{job.title}</h3>
                        <Badge className={`${statusColor(job.status)} text-xs capitalize`}>{job.status}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.county}</span>
                        <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{job.applicationCount} applicants</span>
                        <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{job.viewCount} views</span>
                        <span>Posted {timeAgo(job.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link href={`/employer/jobs/${job.id}/applicants`}>
                        <Button variant="outline" size="sm" className="text-xs gap-1"><Users className="w-3.5 h-3.5" />Applicants</Button>
                      </Link>
                      {job.status === "published" && (
                        <Button variant="outline" size="sm" onClick={() => closeJob(job.id)} className="text-xs text-destructive border-destructive/30 hover:bg-destructive/5 gap-1">
                          <XCircle className="w-3.5 h-3.5" />Close
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
