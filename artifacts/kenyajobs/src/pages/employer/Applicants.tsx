import { useRoute, Link } from "wouter";
import { useListJobApplicants, useGetJob, useUpdateApplication, getListJobApplicantsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Users, Mail, Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import { statusColor, timeAgo } from "@/lib/api";
import { toast } from "sonner";

export default function Applicants() {
  const [, params] = useRoute("/employer/jobs/:id/applicants");
  const id = parseInt(params?.id || "0");
  const queryClient = useQueryClient();

  const { data: job } = useGetJob(id, { query: { enabled: !!id } });
  const { data: applicants, isLoading } = useListJobApplicants(id, { query: { enabled: !!id } });
  const updateMutation = useUpdateApplication();

  const updateStatus = (appId: number, status: string) => {
    updateMutation.mutate(
      { id: appId, data: { status } as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListJobApplicantsQueryKey(id) });
          toast.success(`Applicant ${status}`);
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/employer/jobs" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />Back to My Jobs
        </Link>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary">Applicants</h1>
          {job && <p className="text-muted-foreground mt-1">For: <span className="font-medium text-secondary">{job.title}</span></p>}
        </div>

        {isLoading ? (
          <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
        ) : applicants?.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-lg font-medium text-muted-foreground">No applicants yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applicants?.map(app => (
              <Card key={app.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-secondary">{app.seekerName || "Applicant"}</h3>
                        <Badge className={`${statusColor(app.status)} text-xs capitalize`}>{app.status.replace("_", " ")}</Badge>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
                        <Mail className="w-3.5 h-3.5" />{app.seekerEmail}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5" />Applied {timeAgo(app.createdAt)}
                      </div>
                      {app.coverLetter && (
                        <div className="mt-3 text-sm text-muted-foreground bg-gray-50 rounded-lg p-3 max-h-24 overflow-hidden">
                          {app.coverLetter}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      {app.status === "pending" && (
                        <>
                          <Button size="sm" onClick={() => updateStatus(app.id, "shortlisted")} className="bg-blue-500 hover:bg-blue-600 text-white gap-1 text-xs">
                            <CheckCircle className="w-3.5 h-3.5" />Shortlist
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateStatus(app.id, "interview_scheduled")} className="text-xs gap-1">
                            <Clock className="w-3.5 h-3.5" />Interview
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateStatus(app.id, "rejected")} className="text-xs text-destructive border-destructive/30 gap-1">
                            <XCircle className="w-3.5 h-3.5" />Reject
                          </Button>
                        </>
                      )}
                      {app.status === "shortlisted" && (
                        <Button size="sm" onClick={() => updateStatus(app.id, "approved")} className="bg-green-500 hover:bg-green-600 text-white gap-1 text-xs">
                          <CheckCircle className="w-3.5 h-3.5" />Approve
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
