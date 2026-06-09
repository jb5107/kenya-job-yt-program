import { Link } from "wouter";
import { useGetEmployerDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, Users, CheckCircle, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { statusColor, timeAgo } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const COLORS = ["#6B7280", "#3B82F6", "#EF4444", "#10B981", "#F59E0B"];

export default function EmployerDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetEmployerDashboard();

  const chartData = data?.applicationsByStatus?.map((s, i) => ({ name: s.label, value: s.count })) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-secondary">Employer Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your recruitment pipeline</p>
          </div>
          <Link href="/employer/jobs/new">
            <Button className="bg-primary hover:bg-primary/90 gap-2">
              <Plus className="w-4 h-4" />Post a Job
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Jobs", value: data?.totalJobs ?? 0, icon: Briefcase, color: "text-primary" },
            { label: "Active Jobs", value: data?.activeJobs ?? 0, icon: TrendingUp, color: "text-green-500" },
            { label: "Total Applicants", value: data?.totalApplicants ?? 0, icon: Users, color: "text-blue-500" },
            { label: "Shortlisted", value: data?.shortlisted ?? 0, icon: CheckCircle, color: "text-amber-500" },
          ].map(stat => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
                {isLoading ? <Skeleton className="h-8 w-16 mb-1" /> : <div className="text-3xl font-bold text-secondary">{stat.value}</div>}
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Applications chart */}
          <Card>
            <CardHeader><CardTitle className="text-base">Applications by Status</CardTitle></CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-48" /> :
                chartData.length === 0 ? (
                  <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )
              }
            </CardContent>
          </Card>

          {/* Recent applicants */}
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Applicants</CardTitle>
              <Link href="/employer/jobs"><Button variant="ghost" size="sm" className="text-xs gap-1">View Jobs <ArrowRight className="w-3 h-3" /></Button></Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />) :
                data?.recentApplicants?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">No applicants yet</div>
                ) : data?.recentApplicants?.map(app => (
                  <div key={app.id} className="flex items-start justify-between gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-secondary truncate">{app.seekerName || app.seekerEmail || "Applicant"}</div>
                      <div className="text-xs text-muted-foreground">{app.jobTitle} · {timeAgo(app.createdAt)}</div>
                    </div>
                    <Badge className={`${statusColor(app.status)} text-xs capitalize flex-shrink-0`}>{app.status}</Badge>
                  </div>
                ))
              }
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
