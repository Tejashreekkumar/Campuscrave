import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/store/auth-context";
import { Button, Input, Card } from "@/components/ui/shared";
import { UtensilsCrossed, AlertCircle } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { refetchUser } = useAuth();
  
  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginMutation.mutateAsync({ data: { email, password } });
      await refetchUser();
      setLocation("/menu");
    } catch (error) {
      // Error handled by mutation state
    }
  };

  const fillDemo = (role: string) => {
    setEmail(`${role}@campusbite.com`);
    setPassword(`${role}123`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center text-white shadow-lg mb-6">
          <UtensilsCrossed className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-display font-bold text-foreground">Welcome back</h2>
        <p className="mt-2 text-muted-foreground">Sign in to your CampusBite account</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {loginMutation.isError && (
              <div className="bg-destructive/10 text-destructive p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>Invalid email or password. Please try again.</p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Email address</label>
              <Input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Password</label>
              <Input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" className="w-full" size="lg" isLoading={loginMutation.isPending}>
              Sign in
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-xs text-center font-semibold text-muted-foreground uppercase tracking-wider mb-4">Demo Accounts</p>
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={() => fillDemo('student')} type="button">Student</Button>
              <Button variant="outline" size="sm" onClick={() => fillDemo('staff')} type="button">Staff</Button>
              <Button variant="outline" size="sm" onClick={() => fillDemo('admin')} type="button">Admin</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
