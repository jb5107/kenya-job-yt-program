import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Briefcase, User, Building2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Register() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const [role, setRole] = useState<"seeker" | "employer">("seeker");
  const [form, setForm] = useState({ email: "", password: "", fullName: "", phone: "" });
  const registerMutation = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(
      { data: { ...form, role } },
      {
        onSuccess: (data) => {
          login(data.token, data.user as any);
          const dest = data.user.role === "employer" ? "/employer/company" : "/seeker/dashboard";
          navigate(dest);
          toast.success("Account created successfully! Welcome to KenyaJobs.");
        },
        onError: () => toast.error("Registration failed. Email may already be registered."),
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-2xl">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span style={{ fontFamily: "var(--app-font-heading)" }} className="text-secondary">KenyaJobs</span>
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>Join thousands of Kenyans finding opportunities</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Role selector */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => setRole("seeker")}
                className={cn(
                  "border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all",
                  role === "seeker" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30"
                )}
              >
                <User className="w-6 h-6" />
                <div className="text-sm font-semibold">Job Seeker</div>
                <div className="text-xs text-muted-foreground text-center">Find jobs across Kenya</div>
              </button>
              <button
                type="button"
                onClick={() => setRole("employer")}
                className={cn(
                  "border-2 rounded-xl p-4 flex flex-col items-center gap-2 transition-all",
                  role === "employer" ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/30"
                )}
              >
                <Building2 className="w-6 h-6" />
                <div className="text-sm font-semibold">Employer</div>
                <div className="text-xs text-muted-foreground text-center">Post jobs & hire talent</div>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Full Name</label>
                <Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} placeholder="John Kamau" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Email Address</label>
                <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com" required />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
                <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+254712345678" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Password</label>
                <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" required minLength={6} />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? "Creating account..." : "Create Account"}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
