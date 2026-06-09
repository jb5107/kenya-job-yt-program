import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import Navbar from "@/components/Navbar";
import Landing from "@/pages/Landing";
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import CompanyDetail from "@/pages/CompanyDetail";
import SeekerDashboard from "@/pages/seeker/Dashboard";
import SeekerApplications from "@/pages/seeker/Applications";
import SeekerProfile from "@/pages/seeker/Profile";
import SavedJobs from "@/pages/seeker/SavedJobs";
import EmployerDashboard from "@/pages/employer/Dashboard";
import EmployerJobs from "@/pages/employer/Jobs";
import NewJob from "@/pages/employer/NewJob";
import Applicants from "@/pages/employer/Applicants";
import CompanyProfile from "@/pages/employer/Company";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminUsers from "@/pages/admin/Users";
import AdminJobs from "@/pages/admin/Jobs";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ component: Component, roles }: { component: React.ComponentType; roles?: string[] }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Redirect to="/login" />;
  if (roles && !roles.includes(user.role)) return <Redirect to="/" />;
  return <Component />;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/jobs/:id" component={JobDetail} />
        <Route path="/companies/:id" component={CompanyDetail} />
        <Route path="/login">
          {user ? <Redirect to={user.role === "employer" ? "/employer/dashboard" : user.role === "admin" ? "/admin/dashboard" : "/seeker/dashboard"} /> : <Login />}
        </Route>
        <Route path="/register">
          {user ? <Redirect to="/" /> : <Register />}
        </Route>
        <Route path="/seeker/dashboard">
          <ProtectedRoute component={SeekerDashboard} roles={["seeker"]} />
        </Route>
        <Route path="/seeker/applications">
          <ProtectedRoute component={SeekerApplications} roles={["seeker"]} />
        </Route>
        <Route path="/seeker/profile">
          <ProtectedRoute component={SeekerProfile} roles={["seeker"]} />
        </Route>
        <Route path="/seeker/saved">
          <ProtectedRoute component={SavedJobs} roles={["seeker"]} />
        </Route>
        <Route path="/employer/dashboard">
          <ProtectedRoute component={EmployerDashboard} roles={["employer"]} />
        </Route>
        <Route path="/employer/jobs/new">
          <ProtectedRoute component={NewJob} roles={["employer"]} />
        </Route>
        <Route path="/employer/jobs/:id/applicants">
          <ProtectedRoute component={Applicants} roles={["employer"]} />
        </Route>
        <Route path="/employer/jobs">
          <ProtectedRoute component={EmployerJobs} roles={["employer"]} />
        </Route>
        <Route path="/employer/company">
          <ProtectedRoute component={CompanyProfile} roles={["employer"]} />
        </Route>
        <Route path="/admin/dashboard">
          <ProtectedRoute component={AdminDashboard} roles={["admin"]} />
        </Route>
        <Route path="/admin/users">
          <ProtectedRoute component={AdminUsers} roles={["admin"]} />
        </Route>
        <Route path="/admin/jobs">
          <ProtectedRoute component={AdminJobs} roles={["admin"]} />
        </Route>
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppRoutes />
          </WouterRouter>
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
