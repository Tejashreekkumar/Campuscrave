import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useRegister, RegisterRequestRole } from "@workspace/api-client-react";
import { useAuth } from "@/store/auth-context";
import { Button, Input, Card } from "@/components/ui/shared";
import { UtensilsCrossed, AlertCircle } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegisterRequestRole>("student");
  
  const [, setLocation] = useLocation();
  const { refetchUser } = useAuth();
  
  const registerMutation = useRegister();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await registerMutation.mutateAsync({ data: { name, email, password, role } });
      await refetchUser();
      setLocation("/menu");
    } catch (error) {
      // Error handled by mutation state
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center text-white shadow-lg mb-6">
          <UtensilsCrossed className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-display font-bold text-foreground">Create an account</h2>
        <p className="mt-2 text-muted-foreground">Join CampusBite today</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {registerMutation.isError && (
              <div className="bg-destructive/10 text-destructive p-4 rounded-xl flex items-start gap-3 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>Registration failed. Email might be in use.</p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Full Name</label>
              <Input 
                type="text" 
                required 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
              />
            </div>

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
                placeholder="Create a strong password"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">I am a...</label>
              <select 
                className="flex h-12 w-full rounded-xl border-2 border-input bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 transition-all"
                value={role}
                onChange={(e) => setRole(e.target.value as RegisterRequestRole)}
              >
                <option value="student">Student</option>
                <option value="staff">Canteen Staff</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <Button type="submit" className="w-full mt-2" size="lg" isLoading={registerMutation.isPending}>
              Create Account
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
