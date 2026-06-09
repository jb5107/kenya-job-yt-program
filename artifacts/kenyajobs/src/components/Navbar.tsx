import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Briefcase, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardLink = user?.role === "employer" ? "/employer/dashboard" : user?.role === "admin" ? "/admin/dashboard" : "/seeker/dashboard";

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-white" />
            </div>
            <span style={{ fontFamily: "var(--app-font-heading)" }} className="text-secondary">KenyaJobs</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/jobs" className={`text-sm font-medium transition-colors hover:text-primary ${location === "/jobs" ? "text-primary" : "text-muted-foreground"}`}>
              Browse Jobs
            </Link>
            {!user && (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-primary hover:bg-primary/90">Post a Job</Button>
                </Link>
              </>
            )}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary text-white text-xs">
                        {(user.fullName || user.email).slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{user.fullName || user.email.split("@")[0]}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href={dashboardLink}>Dashboard</Link>
                  </DropdownMenuItem>
                  {user.role === "seeker" && (
                    <>
                      <DropdownMenuItem asChild><Link href="/seeker/applications">My Applications</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/seeker/profile">Profile</Link></DropdownMenuItem>
                    </>
                  )}
                  {user.role === "employer" && (
                    <>
                      <DropdownMenuItem asChild><Link href="/employer/jobs">My Jobs</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href="/employer/company">Company Profile</Link></DropdownMenuItem>
                    </>
                  )}
                  {user.role === "admin" && (
                    <DropdownMenuItem asChild><Link href="/admin/users">Manage Users</Link></DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive">Sign Out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-3 space-y-3">
          <Link href="/jobs" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-muted-foreground hover:text-primary">Browse Jobs</Link>
          {!user && (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block text-sm font-medium">Sign In</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block text-sm font-medium text-primary">Register</Link>
            </>
          )}
          {user && (
            <>
              <Link href={dashboardLink} onClick={() => setMenuOpen(false)} className="block text-sm font-medium">Dashboard</Link>
              <button onClick={() => { logout(); setMenuOpen(false); }} className="block text-sm font-medium text-destructive">Sign Out</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
