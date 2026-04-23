import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import { useUsers, useToggleUserStatus } from "@/hooks/use-users";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { toast } from "sonner";

const roleBadgeClass: Record<string, string> = {
  admin: "bg-primary/10 text-primary border-primary/20",
  trainer: "bg-accent/10 text-accent border-accent/20",
  student: "bg-muted text-muted-foreground border-border",
};

const UsersManagement = () => {
  const { user } = useAuth();
  const { data: users, isLoading } = useUsers();
  const toggleStatus = useToggleUserStatus();
  const [search, setSearch] = useState("");

  if (!user || user.role !== "admin") return null;

  const filtered = (users || []).filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  const handleToggleStatus = async (userId: number, currentActive: boolean) => {
    try {
      await toggleStatus.mutateAsync({ userId, isActive: !currentActive });
      toast.success(currentActive ? "User disabled" : "User enabled");
    } catch { toast.error("Failed to update user status"); }
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Users</h1>
            <p className="text-muted-foreground text-sm">{filtered.length} registered users</p>
          </div>
          <div className="relative w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-10 h-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        {isLoading ? <Skeleton className="h-64 rounded-xl" /> : (
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">User</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Role</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="w-20"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map(u => (
                    <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-semibold text-foreground">{u.name.charAt(0)}</div>
                          <div><p className="text-sm font-medium text-foreground">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><Badge variant="outline" className={roleBadgeClass[u.role]}>{u.role}</Badge></td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${u.is_active ? "text-green-600" : "text-muted-foreground"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${u.is_active ? "bg-green-600" : "bg-muted-foreground"}`} />
                          {u.is_active ? "active" : "disabled"}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(u.id, u.is_active)}>
                          {u.is_active ? "Disable" : "Enable"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && <tr><td colSpan={4} className="text-center py-12 text-muted-foreground">No users found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UsersManagement;
