import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: ("admin" | "faculty" | "student")[];
}

export function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role as any)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <div className="bg-red-50 p-6 rounded-full mb-6">
          <ShieldAlert className="h-16 w-16 text-destructive" />
        </div>
        <h1 className="text-3xl font-display font-bold text-foreground mb-4">Access Denied</h1>
        <p className="text-muted-foreground max-w-md mb-8 text-lg">
          You don't have permission to view this page. Please log in with the appropriate account.
        </p>
        <div className="flex gap-4">
          <Link href="/">
            <Button variant="outline" size="lg" className="rounded-xl">Go Home</Button>
          </Link>
          <Link href="/auth">
            <Button size="lg" className="rounded-xl shadow-lg shadow-primary/20">Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
