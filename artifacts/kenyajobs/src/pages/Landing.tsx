import { useState } from "react";
import { useLocation } from "wouter";
import { useListFeaturedJobs, useListCategories } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Briefcase, Users, TrendingUp, Search, Building2, Monitor, DollarSign, Settings, Heart, Globe, BookOpen, Leaf } from "lucide-react";
import { formatSalary, timeAgo } from "@/lib/api";
import { Link } from "wouter";

const COUNTIES = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Nyeri", "Meru", "Machakos", "Kisii", "Thika"];

const ICON_MAP: Record<string, React.ElementType> = {
  Monitor, DollarSign, Settings, Heart, Building2, Globe, TrendingUp, BookOpen, Leaf,
};

export default function Landing() {
  const [search, setSearch] = useState("");
  const [county, setCounty] = useState("");
  const [, navigate] = useLocation();

  const { data: featuredJobs, isLoading: jobsLoading } = useListFeaturedJobs();
  const { data: categories } = useListCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (county && county !== "all") params.set("county", county);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-secondary text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/20 text-primary-foreground border border-primary/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse inline-block" />
            Kenya's Premier Job Platform
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Find Your Next<br />
            <span className="text-primary">Career Opportunity</span><br />
            Across Kenya
          </h1>
          <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
            Connect with top employers across all 47 counties. From government roles to NGO positions, internships to senior executive opportunities.
          </p>

          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-3 flex flex-col md:flex-row gap-3 shadow-2xl max-w-3xl mx-auto">
            <div className="flex-1 flex items-center gap-2 bg-gray-50 rounded-xl px-4">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Job title, keyword..."
                className="border-0 bg-transparent focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <Select value={county} onValueChange={setCounty}>
              <SelectTrigger className="w-full md:w-48 bg-gray-50 border-0 rounded-xl text-foreground">
                <SelectValue placeholder="All Counties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Counties</SelectItem>
                {COUNTIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-white px-8 rounded-xl h-12">
              Search Jobs
            </Button>
          </form>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary py-10 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-white text-center">
          {[
            { icon: Briefcase, label: "Active Jobs", value: "2,400+" },
            { icon: Building2, label: "Companies", value: "500+" },
            { icon: Users, label: "Job Seekers", value: "50,000+" },
            { icon: MapPin, label: "Counties", value: "47" },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center gap-2">
              <s.icon className="w-8 h-8 opacity-80" />
              <div className="text-3xl font-bold">{s.value}</div>
              <div className="text-sm text-white/70">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-secondary mb-3">Browse by Category</h2>
            <p className="text-muted-foreground">Find opportunities in your field of expertise</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {(categories || []).map(cat => {
              const Icon = ICON_MAP[cat.iconName || "Briefcase"] || Briefcase;
              return (
                <Link key={cat.id} href={`/jobs?category=${cat.slug}`}>
                  <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group">
                    <CardContent className="p-5 flex flex-col items-center text-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm text-secondary">{cat.name}</div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-secondary mb-2">Featured Jobs</h2>
              <p className="text-muted-foreground">Top opportunities from leading employers</p>
            </div>
            <Link href="/jobs">
              <Button variant="outline" className="hidden md:flex">View All Jobs</Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {jobsLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)
              : (featuredJobs || []).map(job => (
                  <Link key={job.id} href={`/jobs/${job.id}`}>
                    <Card className="hover:shadow-lg hover:border-primary/20 transition-all cursor-pointer group h-full">
                      <CardContent className="p-5 flex flex-col gap-3 h-full">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-secondary group-hover:text-primary transition-colors">{job.title}</div>
                            <div className="text-sm text-muted-foreground mt-1">{job.companyName}</div>
                          </div>
                          {job.isFeatured && <Badge className="bg-accent/10 text-accent border-accent/20 flex-shrink-0">Featured</Badge>}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-auto">
                          <Badge variant="outline" className="text-xs flex items-center gap-1">
                            <MapPin className="w-3 h-3" />{job.county}
                          </Badge>
                          <Badge variant="outline" className="text-xs capitalize">{job.jobType}</Badge>
                          <Badge variant="outline" className="text-xs capitalize">{job.experienceLevel}</Badge>
                        </div>
                        {(job.salaryMin || job.salaryMax) && (
                          <div className="text-sm font-medium text-primary">{formatSalary(job.salaryMin, job.salaryMax)}</div>
                        )}
                        <div className="text-xs text-muted-foreground">{timeAgo(job.createdAt)}</div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
            }
          </div>
          <div className="text-center mt-8 md:hidden">
            <Link href="/jobs"><Button variant="outline">View All Jobs</Button></Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-secondary py-16 px-4 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Are You an Employer?</h2>
          <p className="text-gray-300 mb-8">Post your vacancies and reach thousands of qualified candidates across Kenya.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register"><Button className="bg-primary hover:bg-primary/90 text-white px-8">Post a Job</Button></Link>
            <Link href="/jobs"><Button variant="outline" className="border-white text-white hover:bg-white/10 px-8">Browse Candidates</Button></Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-4">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-8 text-sm text-muted-foreground">
          <div>
            <div className="font-bold text-secondary mb-3" style={{ fontFamily: "var(--app-font-heading)" }}>KenyaJobs</div>
            <p>Kenya's premier job opportunity portal connecting talent with opportunity across all 47 counties.</p>
          </div>
          <div>
            <div className="font-semibold text-secondary mb-3">Quick Links</div>
            <ul className="space-y-2">
              <li><Link href="/jobs" className="hover:text-primary">Browse Jobs</Link></li>
              <li><Link href="/register" className="hover:text-primary">Register</Link></li>
              <li><Link href="/login" className="hover:text-primary">Sign In</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-secondary mb-3">Contact</div>
            <p>emj5107@gmail.com</p>
            <p>+254716390672</p>
            <p className="mt-2 text-xs">&copy; 2026 Emmanuel Mutinda. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
