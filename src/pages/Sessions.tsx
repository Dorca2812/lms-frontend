import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import { useSessions, useForceLogout } from "@/hooks/use-users";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogOut, Monitor, Smartphone } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

function timeAgo(dateStr: string) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const Sessions = () => {
  const { user } = useAuth();
  const { data: sessions, isLoading } = useSessions();
  const forceLogout = useForceLogout();

  if (!user || user.role !== "admin") return null;

  const handleForceLogout = async (sessionId: number) => {
    try { await forceLogout.mutateAsync(sessionId); toast.success("Session terminated"); }
    catch { toast.error("Failed to terminate session"); }
  };

  const isMobile = (info: string | null) => info?.toLowerCase().includes("android") || info?.toLowerCase().includes("iphone");

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold font-display text-foreground">Active Sessions</h1>
          <p className="text-muted-foreground text-sm">Monitor and manage user sessions</p>
        </div>
        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
        ) : (
          <div className="space-y-3">
            {(sessions || []).map((session: any) => (
              <div key={session.id} className="bg-card rounded-xl border border-border p-4 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    {isMobile(session.device_info) ? <Smartphone className="w-5 h-5 text-muted-foreground" /> : <Monitor className="w-5 h-5 text-muted-foreground" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{session.user_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{session.user_email || ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  <div className="hidden md:block"><p className="text-xs text-muted-foreground">Device</p><p className="text-foreground text-sm">{session.device_info || "Unknown"}</p></div>
                  <div className="hidden md:block"><p className="text-xs text-muted-foreground">IP</p><p className="font-mono text-foreground text-sm">{session.ip_address || "—"}</p></div>
                  <div><p className="text-xs text-muted-foreground">Login</p><p className="text-foreground text-sm">{timeAgo(session.login_at)}</p></div>
                  <Badge variant={session.is_active ? "default" : "secondary"}>{session.is_active ? "Active" : "Expired"}</Badge>
                  {session.is_active && (
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => handleForceLogout(session.id)}>
                      <LogOut className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {(sessions || []).length === 0 && <p className="text-muted-foreground text-center py-12">No sessions recorded yet.</p>}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Sessions;
