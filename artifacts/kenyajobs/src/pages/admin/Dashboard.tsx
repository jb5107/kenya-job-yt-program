import { Link } from "wouter";
import { useGetAdminDashboard } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, Briefcase, FileText, TrendingUp, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";

const COLORS = ["#006400", "#F59E0B", "#3B82F6", "#EF4444", "#8B5CF6", "#10B981", "#F97316", "#06B6D4"];

export default function AdminDashboard() {
  const { data, isLoading } = useGetAdminDashboard();

  const statsCards = [
    { label: "Total Users", value: data?.totalUsers ?? 0, icon: Users, sub: `${data?.totalSeekers ?? 0} seekers · ${data?.totalEmployers ?? 0} employers`, color: "text-primary" },
    { label: "Total Jobs", value: data?.totalJobs ?? 0, icon: Briefcase, sub: `+${data?.newJobsThisMonth ?? 0} this month`, color: "text-blue-500" },
    { label: "Applications", value: data?.totalApplications ?? 0, icon: FileText, sub: "All time", color: "text-amber-500" },
    { label: "New Users", value: data?.newUsersThisMonth ?? 0, icon: TrendingUp, sub: "This month", color: "text-green-500" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-secondary">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">Platform overview and analytics</p>
          </div>
          <Link href="/admin/users"><Button variant="outline" className="gap-2"><Users className="w-4 h-4" />Manage Users <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statsCards.map(stat => (
            <Card key={stat.label}>
              <CardContent className="p-5">
                <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
                {isLoading ? <Skeleton className="h-8 w-20 mb-1" /> : <div className="text-3xl font-bold text-secondary">{stat.value.toLocaleString()}</div>}
                <div className="font-medium text-sm text-secondary mt-1">{stat.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.sub}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Jobs by Category</CardTitle></CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-56" /> :
                !data?.categoryBreakdown?.length ? (
                  <div className="h-56 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={data.categoryBreakdown} layout="vertical">
                      <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                      <YAxis type="category" dataKey="label" tick={{ fontSize: 10 }} width={110} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                        {data.categoryBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )
              }
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Jobs by County</CardTitle></CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-56" /> :
                !data?.countyBreakdown?.length ? (
                  <div className="h-56 flex items-center justify-center text-muted-foreground text-sm">No data yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={data.countyBreakdown}>
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {data.countyBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )
              }
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
