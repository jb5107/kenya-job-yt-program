import { Link } from "wouter";
import { useListMyApplications } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Briefcase, MapPin, Calendar } from "lucide-react";
import { statusColor, timeAgo } from "@/lib/api";

export default function SeekerApplications() {
  const { data: applications, isLoading } = useListMyApplications();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary">My Applications</h1>
          <p className="text-muted-foreground mt-1">Track all your job applications</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        ) : applications?.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-lg font-medium text-muted-foreground">No applications yet</p>
              <p className="text-sm text-muted-foreground mt-1 mb-6">Start applying to jobs to track them here</p>
              <Link href="/jobs"><Button className="bg-primary hover:bg-primary/90">Browse Jobs</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applications?.map(app => (
              <Card key={app.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-5 flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-secondary">{app.jobTitle || "Job Listing"}</div>
                    <div className="text-sm text-muted-foreground mt-1">{app.companyName}</div>
                    <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />Applied {timeAgo(app.createdAt)}
                    </div>
                    {app.notes && (
                      <div className="mt-2 text-xs text-muted-foreground bg-gray-50 rounded-lg p-2">
                        <span className="font-medium">Note:</span> {app.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <Badge className={`${statusColor(app.status)} capitalize text-xs`}>
                      {app.status.replace("_", " ")}
                    </Badge>
                    <Link href={`/jobs/${app.jobId}`}>
                      <Button variant="outline" size="sm" className="text-xs">View Job</Button>
                    </Link>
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
