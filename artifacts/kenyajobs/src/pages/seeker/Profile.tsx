import { useState, useEffect } from "react";
import { useGetProfile, useUpdateProfile, useListCounties, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { X, Plus, Save } from "lucide-react";
import { toast } from "sonner";

const EDU_LEVELS = ["Certificate", "Diploma", "Bachelor's", "Master's", "PhD", "Other"];

export default function SeekerProfile() {
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetProfile();
  const { data: counties } = useListCounties();
  const updateMutation = useUpdateProfile();

  const [form, setForm] = useState({
    headline: "", summary: "", location: "", county: "", linkedinUrl: "", githubUrl: "",
    websiteUrl: "", experienceYears: "", educationLevel: "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);

  useEffect(() => {
    if (profile) {
      setForm({
        headline: profile.headline || "",
        summary: profile.summary || "",
        location: profile.location || "",
        county: profile.county || "",
        linkedinUrl: profile.linkedinUrl || "",
        githubUrl: profile.githubUrl || "",
        websiteUrl: profile.websiteUrl || "",
        experienceYears: profile.experienceYears?.toString() || "",
        educationLevel: profile.educationLevel || "",
      });
      setSkills(profile.skills || []);
    }
  }, [profile]);

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills(prev => [...prev, s]);
      setSkillInput("");
    }
  };

  const handleSave = () => {
    updateMutation.mutate(
      { data: { ...form, skills, experienceYears: form.experienceYears ? parseInt(form.experienceYears) : undefined } as any },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
          toast.success("Profile updated successfully");
        },
        onError: () => toast.error("Failed to update profile"),
      }
    );
  };

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-secondary">My Profile</h1>
            <p className="text-muted-foreground mt-1">Build a compelling profile to attract employers</p>
          </div>
          <Button onClick={handleSave} disabled={updateMutation.isPending} className="bg-primary hover:bg-primary/90 gap-2">
            <Save className="w-4 h-4" />{updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="text-base">Professional Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Professional Headline</label>
                <Input value={form.headline} onChange={e => setForm(f => ({ ...f, headline: e.target.value }))} placeholder="e.g. Senior Software Engineer | 5+ years" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Professional Summary</label>
                <Textarea value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} placeholder="Write a brief summary about yourself..." rows={4} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Experience (years)</label>
                  <Input type="number" value={form.experienceYears} onChange={e => setForm(f => ({ ...f, experienceYears: e.target.value }))} placeholder="3" min={0} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Education Level</label>
                  <Select value={form.educationLevel} onValueChange={v => setForm(f => ({ ...f, educationLevel: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                    <SelectContent>{EDU_LEVELS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Location</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">City / Town</label>
                  <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Nairobi CBD" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">County</label>
                  <Select value={form.county} onValueChange={v => setForm(f => ({ ...f, county: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select county" /></SelectTrigger>
                    <SelectContent>{(counties || []).map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Skills</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input value={skillInput} onChange={e => setSkillInput(e.target.value)} placeholder="e.g. React, Python, Project Management" onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill())} />
                <Button type="button" onClick={addSkill} variant="outline" size="icon"><Plus className="w-4 h-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map(s => (
                  <Badge key={s} variant="secondary" className="gap-1 pr-1">
                    {s}
                    <button onClick={() => setSkills(prev => prev.filter(sk => sk !== s))} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Online Presence</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: "linkedinUrl", label: "LinkedIn URL", placeholder: "https://linkedin.com/in/yourname" },
                { key: "githubUrl", label: "GitHub URL", placeholder: "https://github.com/yourname" },
                { key: "websiteUrl", label: "Portfolio / Website", placeholder: "https://yoursite.com" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-sm font-medium mb-1.5 block">{f.label}</label>
                  <Input value={(form as any)[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} placeholder={f.placeholder} />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
