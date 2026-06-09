import { Link } from "wouter";
import { useSavedJobs } from "@/lib/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bookmark } from "lucide-react";
import JobCard from "@/components/JobCard";

export default function SavedJobs() {
  const { data: jobs, isLoading } = useSavedJobs();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Saved Jobs</h1>
          <p className="text-muted-foreground mt-1">Jobs you've bookmarked for later</p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
          </div>
        ) : jobs?.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Bookmark className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-lg font-medium text-muted-foreground">No saved jobs yet</p>
              <p className="text-sm text-muted-foreground mt-1 mb-6">
                Click the bookmark icon on any job to save it here
              </p>
              <Link href="/jobs"><Button className="bg-primary hover:bg-primary/90">Browse Jobs</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">{jobs?.length} saved job{jobs?.length !== 1 ? "s" : ""}</p>
            <div className="grid md:grid-cols-2 gap-4">
              {jobs?.map((job: any) => <JobCard key={job.id} job={job} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
