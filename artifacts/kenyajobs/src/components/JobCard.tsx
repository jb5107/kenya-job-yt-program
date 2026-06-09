import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck, Share2, MapPin, Zap } from "lucide-react";
import { formatSalary, timeAgo } from "@/lib/api";
import { computeSkillMatch } from "@/lib/skillMatch";
import { useSavedJobIds, useSaveJobToggle } from "@/lib/hooks";
import { useAuth } from "@/lib/auth";
import { useGetProfile } from "@workspace/api-client-react";
import { toast } from "sonner";

interface Job {
  id: number;
  title: string;
  companyName: string;
  companyLogoUrl?: string | null;
  county: string;
  jobType: string;
  experienceLevel?: string | null;
  category: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  applicationCount: number;
  isFeatured?: boolean | null;
  createdAt: string;
  description?: string | null;
  requirements?: string | null;
  companyId?: number;
}

export default function JobCard({ job }: { job: Job }) {
  const { user } = useAuth();
  const { data: savedIds } = useSavedJobIds();
  const { data: profile } = useGetProfile({ query: { enabled: user?.role === "seeker" } });
  const saveToggle = useSaveJobToggle();
  const isSaved = savedIds?.includes(job.id) ?? false;

  const match = user?.role === "seeker" && profile?.skills?.length
    ? computeSkillMatch(profile.skills as string[], job.title, job.category, job.description, job.requirements)
    : null;

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error("Sign in to save jobs"); return; }
    saveToggle.mutate({ id: job.id, saved: isSaved });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/jobs/${job.id}`;
    if (navigator.share) {
      navigator.share({ title: job.title, text: `Check out this job: ${job.title} at ${job.companyName}`, url });
    } else {
      navigator.clipboard.writeText(url).then(() => toast.success("Link copied!"));
    }
  };

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card className="hover:shadow-lg hover:border-primary/20 transition-all cursor-pointer group h-full relative">
        <CardContent className="p-5 flex flex-col gap-3 h-full">
          <div className="flex items-start gap-3">
            {job.companyLogoUrl ? (
              <img src={job.companyLogoUrl} alt={job.companyName} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-gray-100" />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary font-bold text-sm">
                {job.companyName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-secondary group-hover:text-primary transition-colors text-sm leading-snug">{job.title}</h3>
                  <div className="text-xs text-muted-foreground mt-0.5">{job.companyName}</div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={handleShare} className="p-1.5 rounded-lg hover:bg-gray-100 text-muted-foreground hover:text-secondary transition-colors" title="Share job">
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={handleBookmark} className={`p-1.5 rounded-lg hover:bg-gray-100 transition-colors ${isSaved ? "text-primary" : "text-muted-foreground hover:text-primary"}`} title={isSaved ? "Remove bookmark" : "Save job"}>
                    {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline" className="text-xs flex items-center gap-1 font-normal">
              <MapPin className="w-2.5 h-2.5" />{job.county}
            </Badge>
            <Badge variant="outline" className="text-xs capitalize font-normal">{job.jobType}</Badge>
            <Badge variant="outline" className="text-xs capitalize font-normal">{job.experienceLevel}</Badge>
            {job.isFeatured && <Badge className="text-xs bg-accent/10 text-accent border-accent/30 font-normal">Featured</Badge>}
          </div>

          <div className="flex items-center justify-between mt-auto">
            <div>
              {(job.salaryMin || job.salaryMax) ? (
                <div className="text-xs font-semibold text-primary">{formatSalary(job.salaryMin, job.salaryMax)}</div>
              ) : (
                <div className="text-xs text-muted-foreground">Salary not listed</div>
              )}
              <div className="text-xs text-muted-foreground mt-0.5">{timeAgo(job.createdAt)} · {job.applicationCount} applied</div>
            </div>
            {match && match.score > 0 && (
              <div className="flex items-center gap-1 text-xs font-medium">
                <Zap className="w-3 h-3 text-amber-500" />
                <span className={match.color}>{match.score}%</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
