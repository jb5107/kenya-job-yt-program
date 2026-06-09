import { Link } from "wouter";
import { useGetSeekerDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Briefcase, Clock, CheckCircle, XCircle, MapPin, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { statusColor, timeAgo } from "@/lib/api";

export default function SeekerDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetSeekerDashboard();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary">Welcome back, {user?.fullName?.split(" ")[0] || "there"}</h1>
          <p className="text-muted-foreground mt-1">Here's your job search overview</p>
        </div>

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
                {isLoading ? <Skeleton className="h-8 w-16 mb-1" /> : <div className="text-3xl font-bold text-secondary">{stat.value}</div>}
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
                    No applications yet. <Link href="/jobs" className="text-primary">Browse jobs</Link>
                  </div>
                ) : data?.recentApplications?.map(app => (
                  <div key={app.id} className="flex items-start justify-between gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-secondary truncate">{app.jobTitle || "Job"}</div>
                      <div className="text-xs text-muted-foreground">{app.companyName} · {timeAgo(app.createdAt)}</div>
                    </div>
                    <Badge className={`${statusColor(app.status)} flex-shrink-0 text-xs capitalize`}>{app.status.replace("_", " ")}</Badge>
                  </div>
                ))
              }
            </CardContent>
          </Card>

          {/* Recommended Jobs */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recommended Jobs</CardTitle>
              <Link href="/jobs"><Button variant="ghost" size="sm" className="gap-1 text-xs">View All <ArrowRight className="w-3 h-3" /></Button></Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />) :
                data?.recommendedJobs?.map(job => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <div className="flex items-start justify-between gap-3 p-3 bg-gray-50 rounded-lg hover:bg-primary/5 cursor-pointer transition-colors">
                      <div className="min-w-0">
                        <div className="font-medium text-sm text-secondary truncate">{job.title}</div>
                        <div className="text-xs text-muted-foreground">{job.companyName}</div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <MapPin className="w-3 h-3" />{job.county}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs capitalize flex-shrink-0">{job.jobType}</Badge>
                    </div>
                  </Link>
                ))
              }
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
