import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCreateJob, useListCategories, useListCounties, getListEmployerJobsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const JOB_TYPES = ["full-time", "part-time", "contract", "internship", "attachment", "volunteer", "remote", "hybrid"];
const EXP_LEVELS = ["entry", "mid", "senior", "executive"];

export default function NewJob() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data: categories } = useListCategories();
  const { data: counties } = useListCounties();
  const createMutation = useCreateJob();

  const [form, setForm] = useState({
    title: "", county: "", location: "", category: "", jobType: "", experienceLevel: "",
    description: "", requirements: "", salaryMin: "", salaryMax: "", applicationDeadline: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.county || !form.category || !form.jobType || !form.experienceLevel) {
      toast.error("Please fill in all required fields");
      return;
    }
    createMutation.mutate(
      { data: { ...form, salaryMin: form.salaryMin ? parseInt(form.salaryMin) : undefined, salaryMax: form.salaryMax ? parseInt(form.salaryMax) : undefined } as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListEmployerJobsQueryKey() });
          toast.success("Job posted successfully!");
          navigate("/employer/jobs");
        },
        onError: () => toast.error("Failed to post job. Make sure you have a company profile first."),
      }
    );
  };

  const f = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [key]: e.target.value }));
  const s = (key: string) => (v: string) => setForm(p => ({ ...p, [key]: v }));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/employer/jobs" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />Back to My Jobs
        </Link>
        <h1 className="text-3xl font-bold text-secondary mb-8">Post a New Job</h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="text-base">Job Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Job Title <span className="text-destructive">*</span></label>
                <Input value={form.title} onChange={f("title")} placeholder="e.g. Senior Software Engineer" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">County <span className="text-destructive">*</span></label>
                  <Select value={form.county} onValueChange={s("county")}>
                    <SelectTrigger><SelectValue placeholder="Select county" /></SelectTrigger>
                    <SelectContent>{(counties || []).map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">City / Area</label>
                  <Input value={form.location} onChange={f("location")} placeholder="e.g. Westlands" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Category <span className="text-destructive">*</span></label>
                  <Select value={form.category} onValueChange={s("category")}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>{(categories || []).map(c => <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Job Type <span className="text-destructive">*</span></label>
                  <Select value={form.jobType} onValueChange={s("jobType")}>
                    <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>{JOB_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Experience Level <span className="text-destructive">*</span></label>
                <Select value={form.experienceLevel} onValueChange={s("experienceLevel")}>
                  <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                  <SelectContent>{EXP_LEVELS.map(l => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Job Description</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Description</label>
                <Textarea value={form.description} onChange={f("description")} placeholder="Describe the role, responsibilities, and what makes this a great opportunity..." rows={6} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Requirements</label>
                <Textarea value={form.requirements} onChange={f("requirements")} placeholder="List the qualifications, skills, and experience required..." rows={5} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Compensation & Deadline</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Minimum Salary (KSh)</label>
                  <Input type="number" value={form.salaryMin} onChange={f("salaryMin")} placeholder="50000" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Maximum Salary (KSh)</label>
                  <Input type="number" value={form.salaryMax} onChange={f("salaryMax")} placeholder="100000" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Application Deadline</label>
                <Input type="date" value={form.applicationDeadline} onChange={f("applicationDeadline")} />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3 justify-end">
            <Link href="/employer/jobs"><Button type="button" variant="outline">Cancel</Button></Link>
            <Button type="submit" disabled={createMutation.isPending} className="bg-primary hover:bg-primary/90 px-8">
              {createMutation.isPending ? "Posting..." : "Post Job"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
