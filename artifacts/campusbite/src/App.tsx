import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/store/auth-context";
import { CartProvider } from "@/store/cart-context";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import Menu from "@/pages/menu/index";
import Cart from "@/pages/cart/index";
import OrdersList from "@/pages/orders/index";
import OrderDetail from "@/pages/orders/detail";
import Wallet from "@/pages/wallet/index";
import Feedback from "@/pages/feedback/index";
import StaffDashboard from "@/pages/staff/index";
import AdminDashboard from "@/pages/admin/index";
import TokenDisplay from "@/pages/display/index";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-primary">Loading...</div>;
  
  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    setLocation("/");
    return null;
  }

  return <Component />;
}

function Router() {
  const [location] = useLocation();
  const isDisplayRoute = location === "/display";

  return (
    <>
      {isDisplayRoute ? (
        <Switch>
          <Route path="/display" component={TokenDisplay} />
        </Switch>
      ) : (
        <AppLayout>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            
            <Route path="/menu"><ProtectedRoute component={Menu} /></Route>
            <Route path="/cart"><ProtectedRoute component={Cart} allowedRoles={['student']} /></Route>
            <Route path="/orders"><ProtectedRoute component={OrdersList} allowedRoles={['student', 'staff']} /></Route>
            <Route path="/orders/:id"><ProtectedRoute component={OrderDetail} allowedRoles={['student', 'staff']} /></Route>
            <Route path="/wallet"><ProtectedRoute component={Wallet} allowedRoles={['student']} /></Route>
            <Route path="/feedback"><ProtectedRoute component={Feedback} allowedRoles={['student']} /></Route>
            
            <Route path="/staff"><ProtectedRoute component={StaffDashboard} allowedRoles={['staff']} /></Route>
            <Route path="/admin"><ProtectedRoute component={AdminDashboard} allowedRoles={['admin']} /></Route>
            
            <Route component={NotFound} />
          </Switch>
        </AppLayout>
      )}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <CartProvider>
            <Router />
          </CartProvider>
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
