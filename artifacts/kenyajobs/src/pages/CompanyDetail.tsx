import { useRoute, Link } from "wouter";
import { useGetCompany, useListJobs } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Globe, Users, Building2, CheckCircle, ArrowLeft, Briefcase } from "lucide-react";
import JobCard from "@/components/JobCard";

export default function CompanyDetail() {
  const [, params] = useRoute("/companies/:id");
  const id = parseInt(params?.id || "0");

  const { data: company, isLoading } = useGetCompany(id, { query: { enabled: !!id } });
  const { data: jobsData } = useListJobs(
    { limit: 12 },
    { query: { enabled: !!company } }
  );

  // Filter jobs for this company on the client side
  const companyJobs = jobsData?.jobs?.filter(j => j.companyId === id) || [];

  if (isLoading) return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-48 rounded-2xl" />
      <div className="grid md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
      </div>
    </div>
  );

  if (!company) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <Building2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
      <p className="text-lg font-medium text-muted-foreground">Company not found</p>
      <Link href="/jobs"><Button variant="outline" className="mt-4">Back to Jobs</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/jobs" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Jobs
        </Link>

        {/* Company header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="w-16 h-16 rounded-xl object-cover bg-gray-100" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl flex-shrink-0">
                  {company.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-foreground">{company.name}</h1>
                  {company.isVerified && (
                    <Badge className="bg-green-100 text-green-700 border-green-200 gap-1 text-xs">
                      <CheckCircle className="w-3 h-3" />Verified
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                  {company.industry && (
                    <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-primary" />{company.industry}</span>
                  )}
                  {company.county && (
                    <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-primary" />{company.county}{company.address ? `, ${company.address}` : ""}</span>
                  )}
                  {company.employeeCount && (
                    <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-primary" />{company.employeeCount} employees</span>
                  )}
                  {company.websiteUrl && (
                    <a href={company.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                      <Globe className="w-4 h-4 text-primary" />{company.websiteUrl.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
                {company.description && (
                  <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{company.description}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Jobs from this company */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <Briefcase className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Open Positions</h2>
            {companyJobs.length > 0 && (
              <Badge variant="secondary">{companyJobs.length} job{companyJobs.length !== 1 ? "s" : ""}</Badge>
            )}
          </div>
          {companyJobs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No open positions at the moment</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {companyJobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
