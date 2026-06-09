import { useNotifications, useMarkNotificationsRead } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Bell, BellRing, CheckCheck, Info, AlertCircle, CheckCircle2 } from "lucide-react";
import { timeAgo } from "@/lib/api";
import { cn } from "@/lib/utils";

const typeIcon: Record<string, React.ElementType> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertCircle,
  error: AlertCircle,
};

const typeColor: Record<string, string> = {
  info: "text-blue-500",
  success: "text-green-500",
  warning: "text-amber-500",
  error: "text-red-500",
};

export default function NotificationBell() {
  const { data: notifications } = useNotifications();
  const markRead = useMarkNotificationsRead();

  const unread = (notifications || []).filter(n => !n.isRead).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-muted-foreground hover:text-secondary transition-colors"
          onClick={() => { if (unread > 0) markRead.mutate(); }}
        >
          {unread > 0 ? <BellRing className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="px-3 py-2 flex items-center justify-between">
          <span className="font-semibold text-sm">Notifications</span>
          {unread > 0 && (
            <button onClick={() => markRead.mutate()} className="text-xs text-primary hover:underline flex items-center gap-1">
              <CheckCheck className="w-3 h-3" />Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator />
        {!notifications?.length ? (
          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
            No notifications yet
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto">
            {notifications.slice(0, 10).map((n: any) => {
              const Icon = typeIcon[n.type] || Info;
              return (
                <div key={n.id} className={cn("px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors", !n.isRead && "bg-primary/5")}>
                  <div className="flex items-start gap-2.5">
                    <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${typeColor[n.type] || "text-blue-500"}`} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-secondary leading-tight">{n.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.message}</div>
                      <div className="text-xs text-muted-foreground/60 mt-1">{timeAgo(n.createdAt)}</div>
                    </div>
                    {!n.isRead && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
