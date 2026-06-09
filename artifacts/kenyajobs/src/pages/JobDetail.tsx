import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetJob, useApplyToJob, useListJobs, useGetProfile, getListMyApplicationsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Calendar, DollarSign, Briefcase, Eye, Users, ArrowLeft, Building2, Share2, Copy, MessageCircle, Linkedin, Bookmark, BookmarkCheck, Zap } from "lucide-react";
import { formatSalary, timeAgo } from "@/lib/api";
import { computeSkillMatch } from "@/lib/skillMatch";
import { useSavedJobIds, useSaveJobToggle, useSalaryInsights } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import JobCard from "@/components/JobCard";

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const id = parseInt(params?.id || "0");
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

  const { data: job, isLoading } = useGetJob(id, { query: { enabled: !!id } });
  const { data: profile } = useGetProfile({ query: { enabled: user?.role === "seeker" } });
  const { data: savedIds } = useSavedJobIds();
  const saveToggle = useSaveJobToggle();
  const applyMutation = useApplyToJob();
  const { data: salaryInsights } = useSalaryInsights(job?.category || "");

  const { data: similarData } = useListJobs(
    { category: job?.category, limit: 6 },
    { query: { enabled: !!job?.category } }
  );
  const similarJobs = similarData?.jobs?.filter(j => j.id !== id).slice(0, 3) || [];

  const isSaved = savedIds?.includes(id) ?? false;

  const match = user?.role === "seeker" && profile?.skills?.length && job
    ? computeSkillMatch(profile.skills as string[], job.title, job.category, job.description, job.requirements)
    : null;

  const handleApply = () => {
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

  const handleSave = () => {
    if (!user) { toast.error("Sign in to save jobs"); return; }
    saveToggle.mutate({ id, saved: isSaved });
  };

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/jobs/${id}` : "";

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      toast.success("Link copied to clipboard!");
      setShowShareModal(false);
    });
  };

  if (isLoading) return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-64 rounded-2xl" />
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
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/jobs" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {job.companyName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-foreground leading-tight">{job.title}</h1>
                      <Link href={`/companies/${job.companyId}`} className="text-primary hover:underline font-medium mt-1 block text-sm">
                        {job.companyName}
                      </Link>
                    </div>
                  </div>
                  {job.isFeatured && <Badge className="bg-accent/10 text-accent border-accent/20 flex-shrink-0">Featured</Badge>}
                </div>

                {match && match.score > 0 && (
                  <div className="mb-4 p-3 rounded-xl bg-primary/5 border border-primary/10 flex items-center gap-3">
                    <Zap className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-semibold ${match.color}`}>{match.score}% profile match</span>
                        <span className="text-xs text-muted-foreground">— {match.label}</span>
                      </div>
                      {match.matched.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {match.matched.map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 mb-5">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 text-primary" />
                    {job.county}{job.location ? `, ${job.location}` : ""}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground capitalize">
                    <Briefcase className="w-4 h-4 text-primary" />{job.jobType}
                  </div>
                  {(job.salaryMin || job.salaryMax) && (
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                      <DollarSign className="w-4 h-4" />{formatSalary(job.salaryMin, job.salaryMax)}
                    </div>
                  )}
                  {job.applicationDeadline && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 text-primary" />Deadline: {new Date(job.applicationDeadline).toLocaleDateString("en-KE")}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Badge variant="outline" className="capitalize">{job.experienceLevel} level</Badge>
                  <Badge variant="outline" className="capitalize">{job.category}</Badge>
                </div>

                {salaryInsights && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-xl text-sm border border-border">
                    <span className="text-muted-foreground">Market rate for </span>
                    <span className="font-medium text-foreground capitalize">{job.category}</span>
                    <span className="text-muted-foreground"> roles: </span>
                    <span className="font-semibold text-primary">{formatSalary(salaryInsights.min, salaryInsights.max)}</span>
                    <span className="text-muted-foreground"> (avg KSh {salaryInsights.avg.toLocaleString()}, {salaryInsights.count} listings)</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {job.description && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-foreground mb-4">Job Description</h2>
                  <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.description}</div>
                </CardContent>
              </Card>
            )}

            {job.requirements && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-lg font-bold text-foreground mb-4">Requirements</h2>
                  <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.requirements}</div>
                </CardContent>
              </Card>
            )}

            {similarJobs.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-foreground mb-4">Similar Jobs</h2>
                <div className="grid gap-3">
                  {similarJobs.map(sj => <JobCard key={sj.id} job={sj} />)}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="sticky top-20">
              <CardContent className="p-5 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground"><Eye className="w-4 h-4" />{job.viewCount} views</div>
                  <div className="flex items-center gap-2 text-muted-foreground"><Users className="w-4 h-4" />{job.applicationCount} applicants</div>
                  <div className="text-xs text-muted-foreground">Posted {timeAgo(job.createdAt)}</div>
                </div>

                {user?.role === "seeker" && (
                  <>
                    <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => setShowApplyModal(true)}>
                      Apply Now
                    </Button>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" className="gap-1.5 text-xs" onClick={handleSave}>
                        {isSaved ? <><BookmarkCheck className="w-3.5 h-3.5 text-primary" />Saved</> : <><Bookmark className="w-3.5 h-3.5" />Save</>}
                      </Button>
                      <Button variant="outline" className="gap-1.5 text-xs" onClick={() => setShowShareModal(true)}>
                        <Share2 className="w-3.5 h-3.5" />Share
                      </Button>
                    </div>
                  </>
                )}

                {!user && (
                  <div className="space-y-2">
                    <Link href="/login"><Button className="w-full bg-primary hover:bg-primary/90">Sign In to Apply</Button></Link>
                    <div className="grid grid-cols-2 gap-2">
                      <Link href="/register"><Button variant="outline" className="w-full text-xs">Register</Button></Link>
                      <Button variant="outline" className="gap-1 text-xs" onClick={() => setShowShareModal(true)}>
                        <Share2 className="w-3.5 h-3.5" />Share
                      </Button>
                    </div>
                  </div>
                )}

                <Link href={`/companies/${job.companyId}`}>
                  <Button variant="outline" className="w-full gap-2 text-sm">
                    <Building2 className="w-4 h-4" />View Company
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Dialog open={showApplyModal} onOpenChange={setShowApplyModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for {job.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">at <span className="font-medium text-foreground">{job.companyName}</span> · {job.county}</div>
            <div>
              <label className="text-sm font-medium mb-2 block">Cover Letter <span className="text-muted-foreground font-normal">(optional)</span></label>
              <Textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Introduce yourself and explain why you're the perfect fit..." rows={5} />
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowApplyModal(false)}>Cancel</Button>
              <Button onClick={handleApply} disabled={applyMutation.isPending} className="bg-primary hover:bg-primary/90">
                {applyMutation.isPending ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Share this Job</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="p-3 bg-muted rounded-lg">
              <div className="font-medium text-sm text-foreground">{job.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{job.companyName} · {job.county}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" className="gap-2 text-sm" onClick={handleCopyLink}>
                <Copy className="w-4 h-4" />Copy Link
              </Button>
              <a href={`https://wa.me/?text=${encodeURIComponent(`Check out this job: ${job.title} at ${job.companyName}\n${shareUrl}`)}`} target="_blank" rel="noopener noreferrer" className="contents">
                <Button variant="outline" className="gap-2 text-sm text-green-600 border-green-200 hover:bg-green-50 w-full">
                  <MessageCircle className="w-4 h-4" />WhatsApp
                </Button>
              </a>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Hiring: ${job.title} at ${job.companyName}`)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="contents">
                <Button variant="outline" className="gap-2 text-sm w-full">
                  <span className="font-bold">𝕏</span>Twitter/X
                </Button>
              </a>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="contents">
                <Button variant="outline" className="gap-2 text-sm text-blue-700 border-blue-200 hover:bg-blue-50 w-full">
                  <Linkedin className="w-4 h-4" />LinkedIn
                </Button>
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
