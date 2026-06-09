import { useState } from "react";
import { useAdminListUsers, useAdminUpdateUserStatus, getAdminListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Search, CheckCircle, XCircle } from "lucide-react";
import { statusColor, timeAgo } from "@/lib/api";
import { toast } from "sonner";

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const { data: users, isLoading } = useAdminListUsers();
  const updateMutation = useAdminUpdateUserStatus();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = (users || []).filter(u => {
    const matchSearch = !search || (u.email || "").toLowerCase().includes(search.toLowerCase()) || (u.fullName || "").toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const updateStatus = (id: number, status: "active" | "suspended") => {
    updateMutation.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
          toast.success(`User ${status}`);
        },
        onError: () => toast.error("Failed to update user"),
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary">User Management</h1>
          <p className="text-muted-foreground mt-1">Manage all registered users</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-col sm:flex-row">
          <div className="flex-1 flex items-center gap-2 border border-border rounded-lg px-3 bg-white">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." className="border-0 focus-visible:ring-0" />
          </div>
          <div className="flex gap-2">
            {["all", "seeker", "employer", "admin"].map(r => (
              <Button key={r} variant={roleFilter === r ? "default" : "outline"} size="sm" onClick={() => setRoleFilter(r)} className={roleFilter === r ? "bg-primary hover:bg-primary/90" : ""}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-muted-foreground">No users found</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-border">
                    <tr>
                      {["Name", "Email", "Role", "Status", "Joined", "Actions"].map(h => (
                        <th key={h} className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide px-5 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3.5 text-sm font-medium text-secondary">{user.fullName || "—"}</td>
                        <td className="px-5 py-3.5 text-sm text-muted-foreground">{user.email}</td>
                        <td className="px-5 py-3.5">
                          <Badge variant="outline" className="capitalize text-xs">{user.role}</Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge className={`${statusColor(user.status)} capitalize text-xs`}>{user.status}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-muted-foreground">{timeAgo(user.createdAt)}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex gap-2">
                            {user.status !== "active" && (
                              <Button size="sm" variant="outline" onClick={() => updateStatus(user.id, "active")} className="text-xs gap-1 text-green-600 border-green-200 hover:bg-green-50">
                                <CheckCircle className="w-3 h-3" />Activate
                              </Button>
                            )}
                            {user.status !== "suspended" && user.role !== "admin" && (
                              <Button size="sm" variant="outline" onClick={() => updateStatus(user.id, "suspended")} className="text-xs gap-1 text-destructive border-destructive/20 hover:bg-destructive/5">
                                <XCircle className="w-3 h-3" />Suspend
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
