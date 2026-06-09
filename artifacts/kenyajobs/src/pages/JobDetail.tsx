import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetJob, useApplyToJob, getListMyApplicationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Calendar, DollarSign, Briefcase, Eye, Users, ArrowLeft, Building2 } from "lucide-react";
import { formatSalary, timeAgo } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const id = parseInt(params?.id || "0");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

  const { data: job, isLoading } = useGetJob(id, { query: { enabled: !!id } });
  const applyMutation = useApplyToJob();

  const handleApply = () => {
    if (!user) return;
    applyMutation.mutate(
      { id, data: { coverLetter } },
      {
        onSuccess: () => {
          setShowApplyModal(false);
          setCoverLetter("");
          queryClient.invalidateQueries({ queryKey: getListMyApplicationsQueryKey() });
          toast.success("Application submitted successfully!");
        },
        onError: () => toast.error("Failed to apply. You may have already applied."),
      }
    );
  };

  if (isLoading) return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-48 rounded-2xl" />
    </div>
  );

  if (!job) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
      <p className="text-lg font-medium text-muted-foreground">Job not found</p>
      <Link href="/jobs"><Button variant="outline" className="mt-4">Back to Jobs</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/jobs" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-secondary">{job.title}</h1>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <Building2 className="w-4 h-4" />
                      <span className="font-medium">{job.companyName}</span>
                    </div>
                  </div>
                  {job.isFeatured && <Badge className="bg-accent/10 text-accent border-accent/20">Featured</Badge>}
                </div>

                <div className="flex flex-wrap gap-3 mb-6">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>{job.county}{job.location ? `, ${job.location}` : ""}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Briefcase className="w-4 h-4 text-primary" />
                    <span className="capitalize">{job.jobType}</span>
                  </div>
                  {(job.salaryMin || job.salaryMax) && (
                    <div className="flex items-center gap-1.5 text-sm font-medium text-primary">
                      <DollarSign className="w-4 h-4" />
                      <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                    </div>
                  )}
                  {job.applicationDeadline && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className="capitalize">{job.experienceLevel} level</Badge>
                  <Badge variant="outline" className="capitalize">{job.category}</Badge>
                </div>
              </CardContent>
            </Card>

            {job.description && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-secondary mb-4">Job Description</h2>
                  <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.description}</div>
                </CardContent>
              </Card>
            )}

            {job.requirements && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-secondary mb-4">Requirements</h2>
                  <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.requirements}</div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Eye className="w-4 h-4" /><span>{job.viewCount} views</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" /><span>{job.applicationCount} applicants</span>
                </div>
                <div className="text-xs text-muted-foreground">Posted {timeAgo(job.createdAt)}</div>

                {user?.role === "seeker" ? (
                  <Button
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={() => setShowApplyModal(true)}
                  >
                    Apply Now
                  </Button>
                ) : !user ? (
                  <div className="space-y-2">
                    <Link href="/login"><Button className="w-full bg-primary hover:bg-primary/90">Sign In to Apply</Button></Link>
                    <Link href="/register"><Button variant="outline" className="w-full">Register Now</Button></Link>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={showApplyModal} onOpenChange={setShowApplyModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for {job.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Cover Letter (Optional)</label>
              <Textarea
                value={coverLetter}
                onChange={e => setCoverLetter(e.target.value)}
                placeholder="Write a brief cover letter introducing yourself and why you're a great fit..."
                rows={5}
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowApplyModal(false)}>Cancel</Button>
              <Button
                onClick={handleApply}
                disabled={applyMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {applyMutation.isPending ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
