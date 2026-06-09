import { Link } from "wouter";
import { useGetSeekerDashboard, useGetProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Briefcase, Clock, CheckCircle, XCircle, MapPin, ArrowRight, User, Zap } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { statusColor, timeAgo } from "@/lib/api";
import { getProfileCompletion } from "@/lib/skillMatch";
import { cn } from "@/lib/utils";

export default function SeekerDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetSeekerDashboard();
  const { data: profile } = useGetProfile();

  const { percent, missing } = getProfileCompletion(profile || null, user);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.fullName?.split(" ")[0] || "there"} 👋</h1>
          <p className="text-muted-foreground mt-1">Here's your job search overview</p>
        </div>

        {/* Profile Completion Widget */}
        {percent < 100 && (
          <Card className="mb-6 border-primary/20 bg-primary/5 dark:bg-primary/10">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div>
                      <div className="font-semibold text-foreground text-sm">Complete your profile</div>
                      <div className="text-xs text-muted-foreground mt-0.5">A complete profile gets 3× more views from employers</div>
                    </div>
                    <div className="text-2xl font-bold text-primary flex-shrink-0">{percent}%</div>
                  </div>
                  <div className="w-full bg-primary/20 rounded-full h-2 mb-3">
                    <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${percent}%` }} />
                  </div>
                  {missing.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {missing.slice(0, 3).map(m => (
                        <Badge key={m} variant="outline" className="text-xs">{m}</Badge>
                      ))}
                      {missing.length > 3 && <Badge variant="outline" className="text-xs">+{missing.length - 3} more</Badge>}
                    </div>
                  )}
                </div>
                <Link href="/seeker/profile">
                  <Button size="sm" className="bg-primary hover:bg-primary/90 flex-shrink-0">Update Profile</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Applications", value: data?.totalApplications ?? 0, icon: Briefcase, color: "text-primary" },
            { label: "Pending", value: data?.pendingApplications ?? 0, icon: Clock, color: "text-amber-500" },
            { label: "Shortlisted", value: data?.shortlistedApplications ?? 0, icon: CheckCircle, color: "text-blue-500" },
            { label: "Rejected", value: data?.rejectedApplications ?? 0, icon: XCircle, color: "text-red-500" },
          ].map(stat => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
                {isLoading ? <Skeleton className="h-8 w-16 mb-1" /> : <div className="text-3xl font-bold text-foreground">{stat.value}</div>}
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Applications */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Applications</CardTitle>
              <Link href="/seeker/applications"><Button variant="ghost" size="sm" className="gap-1 text-xs">View All <ArrowRight className="w-3 h-3" /></Button></Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />) :
                data?.recentApplications?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No applications yet. <Link href="/jobs" className="text-primary hover:underline">Browse jobs</Link>
                  </div>
                ) : data?.recentApplications?.map(app => (
                  <div key={app.id} className="flex items-start justify-between gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-foreground truncate">{app.jobTitle || "Job"}</div>
                      <div className="text-xs text-muted-foreground">{app.companyName} · {timeAgo(app.createdAt)}</div>
                    </div>
                    <Badge className={`${statusColor(app.status)} flex-shrink-0 text-xs capitalize`}>{app.status.replace("_", " ")}</Badge>
                  </div>
                ))
              }
            </CardContent>
          </Card>

          {/* Recommended Jobs with skill match */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recommended for You</CardTitle>
              <Link href="/jobs"><Button variant="ghost" size="sm" className="gap-1 text-xs">View All <ArrowRight className="w-3 h-3" /></Button></Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />) :
                data?.recommendedJobs?.map(job => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <div className="flex items-start justify-between gap-3 p-3 bg-muted/50 rounded-lg hover:bg-primary/5 cursor-pointer transition-colors">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-sm text-foreground truncate">{job.title}</div>
                        <div className="text-xs text-muted-foreground">{job.companyName}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />{job.county}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <Badge variant="outline" className="text-xs capitalize">{job.jobType}</Badge>
                      </div>
                    </div>
                  </Link>
                ))
              }
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: "/jobs", label: "Browse Jobs", icon: Briefcase, desc: "Find new opportunities" },
            { href: "/seeker/applications", label: "Applications", icon: Clock, desc: "Track your applications" },
            { href: "/seeker/saved", label: "Saved Jobs", icon: CheckCircle, desc: "View bookmarked jobs" },
            { href: "/seeker/profile", label: "My Profile", icon: User, desc: "Update your profile" },
          ].map(action => (
            <Link key={action.href} href={action.href}>
              <Card className="hover:shadow-md hover:border-primary/20 transition-all cursor-pointer group">
                <CardContent className="p-4 text-center">
                  <action.icon className="w-6 h-6 text-primary mx-auto mb-2 group-hover:scale-110 transition-transform" />
                  <div className="text-sm font-medium text-foreground">{action.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{action.desc}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
