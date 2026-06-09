import { useState, useEffect } from "react";
import { useListCompanies, useCreateCompany, useUpdateCompany, useListCounties, getListCompaniesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Save, CheckCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Education", "Government", "NGO", "Agriculture", "Hospitality", "Manufacturing", "Retail", "Media", "Other"];
const EMP_COUNTS = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];

export default function CompanyProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: companies, isLoading } = useListCompanies();
  const { data: counties } = useListCounties();
  const createMutation = useCreateCompany();
  const updateMutation = useUpdateCompany();

  const myCompany = companies?.find(c => c.ownerId === user?.id);

  const [form, setForm] = useState({
    name: "", description: "", county: "", address: "", websiteUrl: "", industry: "", employeeCount: "", kraPin: "",
  });

  useEffect(() => {
    if (myCompany) {
      setForm({
        name: myCompany.name || "",
        description: myCompany.description || "",
        county: myCompany.county || "",
        address: myCompany.address || "",
        websiteUrl: myCompany.websiteUrl || "",
        industry: myCompany.industry || "",
        employeeCount: myCompany.employeeCount || "",
        kraPin: myCompany.kraPin || "",
      });
    }
  }, [myCompany]);

  const handleSave = () => {
    if (!form.name) { toast.error("Company name is required"); return; }
    if (myCompany) {
      updateMutation.mutate(
        { id: myCompany.id, data: form },
        {
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() }); toast.success("Company profile updated"); },
          onError: () => toast.error("Failed to update company"),
        }
      );
    } else {
      createMutation.mutate(
        { data: form },
        {
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() }); toast.success("Company profile created"); },
          onError: () => toast.error("Failed to create company"),
        }
      );
    }
  };

  const f = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({ ...p, [key]: e.target.value }));
  const s = (key: string) => (v: string) => setForm(p => ({ ...p, [key]: v }));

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
            <h1 className="text-3xl font-bold text-secondary">Company Profile</h1>
            <p className="text-muted-foreground mt-1">{myCompany ? "Manage your company information" : "Set up your company profile to start posting jobs"}</p>
          </div>
          <div className="flex items-center gap-3">
            {myCompany?.isVerified && (
              <Badge className="bg-green-100 text-green-700 gap-1"><CheckCircle className="w-3.5 h-3.5" />Verified</Badge>
            )}
            <Button onClick={handleSave} disabled={createMutation.isPending || updateMutation.isPending} className="bg-primary hover:bg-primary/90 gap-2">
              <Save className="w-4 h-4" />{(createMutation.isPending || updateMutation.isPending) ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </div>

        {!myCompany && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
            You need a company profile before you can post jobs.
          </div>
        )}

        <div className="space-y-5">
          <Card>
            <CardHeader><CardTitle className="text-base">Company Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Company Name <span className="text-destructive">*</span></label>
                <Input value={form.name} onChange={f("name")} placeholder="Acme Corp Ltd" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Company Description</label>
                <Textarea value={form.description} onChange={f("description")} placeholder="Tell candidates about your company, culture, and mission..." rows={4} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Industry</label>
                  <Select value={form.industry} onValueChange={s("industry")}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>{INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Number of Employees</label>
                  <Select value={form.employeeCount} onValueChange={s("employeeCount")}>
                    <SelectTrigger><SelectValue placeholder="Company size" /></SelectTrigger>
                    <SelectContent>{EMP_COUNTS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Location & Contact</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">County</label>
                  <Select value={form.county} onValueChange={s("county")}>
                    <SelectTrigger><SelectValue placeholder="Select county" /></SelectTrigger>
                    <SelectContent>{(counties || []).map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Physical Address</label>
                  <Input value={form.address} onChange={f("address")} placeholder="123 Moi Avenue, Nairobi" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Website URL</label>
                <Input value={form.websiteUrl} onChange={f("websiteUrl")} placeholder="https://yourcompany.co.ke" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Legal Information</CardTitle></CardHeader>
            <CardContent>
              <div>
                <label className="text-sm font-medium mb-1.5 block">KRA PIN</label>
                <Input value={form.kraPin} onChange={f("kraPin")} placeholder="A123456789Z" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
