import { useState } from "react";
import { useListJobs, useListCategories, useListCounties } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Search, SlidersHorizontal, Briefcase } from "lucide-react";
import JobCard from "@/components/JobCard";

const JOB_TYPES = ["full-time", "part-time", "contract", "internship", "attachment", "volunteer", "remote", "hybrid"];
const EXPERIENCE_LEVELS = ["entry", "mid", "senior", "executive"];

export default function Jobs() {
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");

  const [search, setSearch] = useState(params.get("search") || "");
  const [county, setCounty] = useState(params.get("county") || "all");
  const [category, setCategory] = useState(params.get("category") || "all");
  const [jobType, setJobType] = useState("all");
  const [experienceLevel, setExperienceLevel] = useState("all");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState(search);

  const queryParams = {
    search: search || undefined,
    county: county !== "all" ? county : undefined,
    category: category !== "all" ? category : undefined,
    jobType: jobType !== "all" ? jobType : undefined,
    experienceLevel: experienceLevel !== "all" ? experienceLevel : undefined,
    page,
    limit: 12,
  };

  const { data, isLoading } = useListJobs(queryParams);
  const { data: categories } = useListCategories();
  const { data: counties } = useListCounties();

  const jobs = data?.jobs || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 12);

  const handleSearch = () => { setSearch(searchInput); setPage(1); };

  return (
    <div className="min-h-screen bg-background">
      {/* Search header */}
      <div className="bg-secondary dark:bg-secondary/80 text-white py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Find Your Perfect Job in Kenya</h1>
          <p className="text-white/70 mb-6">{total > 0 ? `${total} opportunities across all 47 counties` : "Opportunities across all 47 counties"}</p>
          <div className="flex gap-3 flex-col sm:flex-row">
            <div className="flex-1 flex items-center gap-2 bg-white/10 border border-white/20 rounded-xl px-4">
              <Search className="w-4 h-4 text-white/60 flex-shrink-0" />
              <Input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="Job title, keyword, company..."
                className="border-0 bg-transparent text-white placeholder:text-white/50 focus-visible:ring-0"
              />
            </div>
            <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90 text-white px-8 rounded-xl">Search</Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="border-white/20 text-white hover:bg-white/10 gap-2"
            >
              <SlidersHorizontal className="w-4 h-4" /> Filters {showFilters ? "▲" : "▼"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Filters sidebar */}
        <aside className={`lg:block lg:w-64 flex-shrink-0 ${showFilters ? "block" : "hidden"}`}>
          <Card>
            <CardContent className="p-5 space-y-5">
              <div className="font-semibold text-foreground">Filters</div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">County</label>
                <Select value={county} onValueChange={v => { setCounty(v); setPage(1); }}>
                  <SelectTrigger><SelectValue placeholder="All Counties" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Counties</SelectItem>
                    {(counties || []).map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Category</label>
                <Select value={category} onValueChange={v => { setCategory(v); setPage(1); }}>
                  <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {(categories || []).map(c => <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Job Type</label>
                <Select value={jobType} onValueChange={v => { setJobType(v); setPage(1); }}>
                  <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {JOB_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">Experience</label>
                <Select value={experienceLevel} onValueChange={v => { setExperienceLevel(v); setPage(1); }}>
                  <SelectTrigger><SelectValue placeholder="All Levels" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    {EXPERIENCE_LEVELS.map(l => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" className="w-full" onClick={() => { setCounty("all"); setCategory("all"); setJobType("all"); setExperienceLevel("all"); setSearch(""); setSearchInput(""); setPage(1); }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* Job list */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Loading..." : `${total} job${total !== 1 ? "s" : ""} found`}
            </p>
          </div>
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium">No jobs found</p>
              <p className="text-sm mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {jobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
