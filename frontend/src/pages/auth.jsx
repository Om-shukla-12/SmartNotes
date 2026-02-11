import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { insertUserSchema } from "@/lib/validation";
import { Loader2 } from "lucide-react";
// Schemas
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});
const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string().min(1, "Confirm password is required"),
  department: z.string().optional(),
}).refine(data => {
  if (data.role === 'faculty' && !data.department)
    return false;
  return true;
}, {
  message: "Department is required for faculty",
  path: ["department"]
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
export default function AuthPage() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const defaultTab = searchParams.get("mode") || "login";
  const { login, register, user } = useAuth();
  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'admin')
        setLocation("/dashboard/admin");
      else if (user.role === 'faculty')
        setLocation("/dashboard/faculty");
      else
        setLocation("/dashboard/student");
    }
  }, [user, setLocation]);
  // Login Form
  const { register: registerLogin, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm({
    resolver: zodResolver(loginSchema)
  });
  // Register Form
  const { register: registerReg, handleSubmit: handleRegSubmit, setValue, watch, formState: { errors: regErrors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "student" }
  });
  const selectedRole = watch("role");
  const onLogin = (data) => {
    login.mutate(data);
  };
  const onRegister = (data) => {
    register.mutate(data);
  };
  return (<div className="flex items-center justify-center min-h-[calc(100vh-100px)] py-12">
    <Card className="w-full max-w-md shadow-2xl border-white/20 bg-white/80 backdrop-blur-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-3xl font-display font-bold text-primary">SmartNotes</CardTitle>
        <CardDescription>Enter your credentials to continue</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 h-12 rounded-xl bg-slate-100 p-1">
            <TabsTrigger value="login" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Login</TabsTrigger>
            <TabsTrigger value="register" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Email / Username</Label>
                <Input id="username" {...registerLogin("username")} className="rounded-xl h-12" placeholder="Enter email or username" />
                {loginErrors.username && <p className="text-xs text-destructive">{loginErrors.username.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" {...registerLogin("password")} className="rounded-xl h-12" placeholder="••••••••" />
                {loginErrors.password && <p className="text-xs text-destructive">{loginErrors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl text-lg font-semibold shadow-lg shadow-primary/25" disabled={login.isPending}>
                {login.isPending ? <Loader2 className="animate-spin" /> : "Log In"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegSubmit(onRegister)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select onValueChange={(val) => setValue("role", val)} defaultValue="student">
                    <SelectTrigger className="rounded-xl h-12 bg-transparent">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="faculty">Faculty</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-username">Username</Label>
                  <Input id="reg-username" {...registerReg("username")} className="rounded-xl h-12" placeholder="jdoe" />
                  {regErrors.username && <p className="text-xs text-destructive">{regErrors.username.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" {...registerReg("name")} className="rounded-xl h-12" placeholder="John Doe" />
                {regErrors.name && <p className="text-xs text-destructive">{regErrors.name.message}</p>}
              </div>

              {selectedRole === 'faculty' && (<div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select onValueChange={(val) => setValue("department", val)}>
                  <SelectTrigger className="rounded-xl h-12">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CSE">Computer Science</SelectItem>
                    <SelectItem value="ECE">Electronics</SelectItem>
                    <SelectItem value="MECH">Mechanical</SelectItem>
                    <SelectItem value="CIVIL">Civil</SelectItem>
                  </SelectContent>
                </Select>
                {regErrors.department && <p className="text-xs text-destructive">{regErrors.department.message}</p>}
              </div>)}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...registerReg("email")} className="rounded-xl h-12" placeholder="john@example.com" />
                {regErrors.email && <p className="text-xs text-destructive">{regErrors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input id="reg-password" type="password" {...registerReg("password")} className="rounded-xl h-12" placeholder="••••••••" />
                {regErrors.password && <p className="text-xs text-destructive">{regErrors.password.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input id="confirm-password" type="password" {...registerReg("confirmPassword")} className="rounded-xl h-12" placeholder="••••••••" />
                {regErrors.confirmPassword && <p className="text-xs text-destructive">{regErrors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" className="w-full h-12 rounded-xl text-lg font-semibold shadow-lg shadow-primary/25" disabled={register.isPending}>
                {register.isPending ? <Loader2 className="animate-spin" /> : "Register"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Protected by SmartNotes Security
      </CardFooter>
    </Card>
  </div>);
}
