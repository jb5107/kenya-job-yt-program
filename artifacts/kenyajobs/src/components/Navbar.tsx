import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Briefcase, Menu, X, Sun, Moon, Bookmark } from "lucide-react";
import { useState } from "react";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardLink = user?.role === "employer" ? "/employer/dashboard" : user?.role === "admin" ? "/admin/dashboard" : "/seeker/dashboard";

  return (
    <nav className="sticky top-0 z-50 bg-background border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span style={{ fontFamily: "var(--app-font-heading)" }} className="text-foreground">KenyaJobs</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link href="/jobs" className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary ${location.startsWith("/jobs") ? "text-primary" : "text-muted-foreground"}`}>
              Browse Jobs
            </Link>

            <button onClick={toggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-muted-foreground hover:text-secondary transition-colors ml-1">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {!user && (
              <>
                <Link href="/login" className="ml-1">
                  <Button variant="outline" size="sm">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-primary hover:bg-primary/90">Post a Job</Button>
                </Link>
              </>
            )}

            {user && (
              <div className="flex items-center gap-1 ml-2">
                {user.role === "seeker" && (
                  <Link href="/seeker/saved" title="Saved Jobs">
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-muted-foreground hover:text-primary transition-colors">
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </Link>
                )}
                <NotificationBell />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 ml-1 hover:opacity-80 transition-opacity">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-primary text-white text-xs">
                          {(user.fullName || user.email).slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium hidden lg:block">{user.fullName?.split(" ")[0] || user.email.split("@")[0]}</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <div className="px-3 py-2 border-b border-border">
                      <div className="font-medium text-sm">{user.fullName || user.email.split("@")[0]}</div>
                      <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                    </div>
                    <DropdownMenuItem asChild><Link href={dashboardLink}>Dashboard</Link></DropdownMenuItem>
                    {user.role === "seeker" && (
                      <>
                        <DropdownMenuItem asChild><Link href="/seeker/applications">My Applications</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href="/seeker/saved">Saved Jobs</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href="/seeker/profile">Profile</Link></DropdownMenuItem>
                      </>
                    )}
                    {user.role === "employer" && (
                      <>
                        <DropdownMenuItem asChild><Link href="/employer/jobs">My Jobs</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href="/employer/jobs/new">Post a Job</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href="/employer/company">Company Profile</Link></DropdownMenuItem>
                      </>
                    )}
                    {user.role === "admin" && (
                      <>
                        <DropdownMenuItem asChild><Link href="/admin/users">Manage Users</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href="/admin/jobs">Manage Jobs</Link></DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive">Sign Out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button onClick={toggle} className="p-2 rounded-lg text-muted-foreground">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user && <NotificationBell />}
            <button className="p-2" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          <Link href="/jobs" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">Browse Jobs</Link>
          {!user ? (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">Sign In</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-primary font-medium">Register</Link>
            </>
          ) : (
            <>
              <Link href={dashboardLink} onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">Dashboard</Link>
              {user.role === "seeker" && <Link href="/seeker/saved" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">Saved Jobs</Link>}
              <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-destructive">Sign Out</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
