import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { LayoutShell } from "@/components/layout-shell";
import { RoleGuard } from "@/components/role-guard";
// Pages
import Landing from "@/pages/landing";
import AuthPage from "@/pages/auth";
import Developers from "@/pages/developers";
import Contact from "@/pages/contact";
import Feedback from "@/pages/feedback";
import StudentDashboard from "@/pages/dashboard/student";
import FacultyDashboard from "@/pages/dashboard/faculty";
import GroupMaterials from "@/pages/dashboard/group-materials";
import AdminDashboard from "@/pages/dashboard/admin";
function Router() {
  return (<LayoutShell>
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/developers" component={Developers} />
      <Route path="/contact" component={Contact} />
      <Route path="/feedback" component={Feedback} />

      {/* Protected Routes */}
      <Route path="/dashboard/student">
        <RoleGuard allowedRoles={["student"]}>
          <StudentDashboard />
        </RoleGuard>
      </Route>

      <Route path="/dashboard/faculty/group/:id">
        <RoleGuard allowedRoles={["faculty"]}>
          <GroupMaterials />
        </RoleGuard>
      </Route>

      <Route path="/dashboard/faculty">
        <RoleGuard allowedRoles={["faculty"]}>
          <FacultyDashboard />
        </RoleGuard>
      </Route>

      <Route path="/dashboard/admin">
        <RoleGuard allowedRoles={["admin"]}>
          <AdminDashboard />
        </RoleGuard>
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  </LayoutShell>);
}
function App() {
  return (<QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Router />
    </TooltipProvider>
  </QueryClientProvider>);
}
export default App;
