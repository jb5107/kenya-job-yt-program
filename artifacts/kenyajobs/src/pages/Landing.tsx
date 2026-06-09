import { useState } from "react";
import { useLocation } from "wouter";
import { useListFeaturedJobs, useListCategories, useListJobs, useListCompanies } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Briefcase, Users, Building2, Monitor, DollarSign, Settings, Heart, Globe, BookOpen, Leaf, TrendingUp, Star, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import JobCard from "@/components/JobCard";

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
  const { data: allJobsData } = useListJobs({ limit: 1 });
  const { data: companiesData } = useListCompanies();

  const totalJobs = allJobsData?.total || 0;
  const totalCompanies = companiesData?.length || 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (county && county !== "all") params.set("county", county);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-secondary dark:bg-secondary/90 text-white py-20 px-4">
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
            Connect with top employers across all 47 counties. From Safaricom to UN Kenya, internships to executive roles.
          </p>

          <form onSubmit={handleSearch} className="bg-white dark:bg-gray-900 rounded-2xl p-3 flex flex-col md:flex-row gap-3 shadow-2xl max-w-3xl mx-auto">
            <div className="flex-1 flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-4">
              <Briefcase className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Job title, keyword..."
                className="border-0 bg-transparent focus-visible:ring-0 text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <Select value={county} onValueChange={setCounty}>
              <SelectTrigger className="w-full md:w-48 bg-gray-50 dark:bg-gray-800 border-0 rounded-xl text-foreground">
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

      {/* Live Stats */}
      <section className="bg-primary py-10 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-white text-center">
          {[
            { icon: Briefcase, label: "Active Jobs", value: totalJobs > 0 ? `${totalJobs}+` : "Loading..." },
            { icon: Building2, label: "Employers", value: totalCompanies > 0 ? `${totalCompanies}` : "Loading..." },
            { icon: Users, label: "Job Seekers", value: "Growing" },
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
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-3">Browse by Category</h2>
            <p className="text-muted-foreground">Find opportunities in your field of expertise</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {(categories || []).map(cat => {
              const Icon = ICON_MAP[cat.iconName || "Briefcase"] || Briefcase;
              return (
                <Link key={cat.id} href={`/jobs?category=${cat.slug}`}>
                  <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group">
                    <CardContent className="p-5 flex flex-col items-center text-center gap-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                        <Icon className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                      </div>
                      <div className="font-semibold text-sm text-foreground">{cat.name}</div>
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
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-5 h-5 text-accent fill-current" />
                <h2 className="text-3xl font-bold text-foreground">Featured Jobs</h2>
              </div>
              <p className="text-muted-foreground">Top opportunities from leading Kenyan employers</p>
            </div>
            <Link href="/jobs">
              <Button variant="outline" className="hidden md:flex gap-2">View All Jobs <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobsLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)
              : (featuredJobs || []).slice(0, 6).map(job => <JobCard key={job.id} job={job} />)
            }
          </div>
          <div className="text-center mt-8">
            <Link href="/jobs">
              <Button variant="outline" className="gap-2">Browse All {totalJobs > 0 ? totalJobs : ""} Jobs <ArrowRight className="w-4 h-4" /></Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-3">How KenyaJobs Works</h2>
          <p className="text-muted-foreground mb-12">Find your next opportunity in three simple steps</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Create Your Profile", desc: "Build a professional profile with your skills, experience, and preferred location in Kenya.", icon: Users },
              { step: "02", title: "Browse & Apply", desc: "Search thousands of jobs across all 47 counties. Apply with one click and track your applications.", icon: Briefcase },
              { step: "03", title: "Get Hired", desc: "Get shortlisted by top Kenyan employers and land your dream job.", icon: TrendingUp },
            ].map(s => (
              <div key={s.step} className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <s.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-accent text-white text-xs font-bold rounded-full flex items-center justify-center">{s.step}</div>
                </div>
                <h3 className="font-bold text-lg text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-secondary dark:bg-secondary/90 py-16 px-4 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Are You an Employer?</h2>
          <p className="text-gray-300 mb-8">Post your vacancies and reach thousands of qualified candidates across all 47 Kenyan counties.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register"><Button className="bg-primary hover:bg-primary/90 text-white px-8">Post a Job Free</Button></Link>
            <Link href="/jobs"><Button variant="outline" className="border-white/30 text-white hover:bg-white/10 px-8">Browse Talent</Button></Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-4 bg-background">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-8 text-sm text-muted-foreground">
          <div>
            <div className="font-bold text-foreground mb-3 flex items-center gap-2" style={{ fontFamily: "var(--app-font-heading)" }}>
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center"><Briefcase className="w-3.5 h-3.5 text-white" /></div>
              KenyaJobs
            </div>
            <p>Kenya's premier job opportunity portal connecting talent with opportunity across all 47 counties.</p>
          </div>
          <div>
            <div className="font-semibold text-foreground mb-3">Quick Links</div>
            <ul className="space-y-2">
              <li><Link href="/jobs" className="hover:text-primary transition-colors">Browse Jobs</Link></li>
              <li><Link href="/register" className="hover:text-primary transition-colors">Register</Link></li>
              <li><Link href="/login" className="hover:text-primary transition-colors">Sign In</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-foreground mb-3">Contact</div>
            <p>emj5107@gmail.com</p>
            <p>+254716390672</p>
            <p className="mt-3 text-xs">&copy; 2026 Emmanuel Mutinda. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
