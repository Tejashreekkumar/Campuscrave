import { Link, useLocation } from "wouter";
import { useAuth } from "@/store/auth-context";
import { useCart } from "@/store/cart-context";
import { Button } from "@/components/ui/shared";
import { UtensilsCrossed, ShoppingBag, Wallet, ClipboardList, LogOut, LayoutDashboard, Contrast, Menu as MenuIcon, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavLink = ({ href, icon: Icon, children }: { href: string, icon: any, children: React.ReactNode }) => {
    const isActive = location === href || location.startsWith(href + '/');
    return (
      <Link href={href} onClick={() => setMobileOpen(false)} className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-colors",
        isActive 
          ? "bg-primary/10 text-primary" 
          : "text-muted-foreground hover:bg-black/5 hover:text-foreground"
      )}>
        <Icon className="w-5 h-5" />
        {children}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <UtensilsCrossed className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-foreground">
              Campus<span className="text-primary">Bite</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2">
            {!isAuthenticated && (
              <>
                <Link href="/login"><Button variant="ghost">Log in</Button></Link>
                <Link href="/register"><Button>Sign up</Button></Link>
              </>
            )}

            {isAuthenticated && user?.role === 'student' && (
              <>
                <NavLink href="/menu" icon={UtensilsCrossed}>Menu</NavLink>
                <NavLink href="/orders" icon={ClipboardList}>My Orders</NavLink>
                <NavLink href="/wallet" icon={Wallet}>Wallet</NavLink>
                <Link href="/cart" className="relative ml-2">
                  <Button variant={location === '/cart' ? 'primary' : 'secondary'} size="icon" className="rounded-xl">
                    <ShoppingBag className="w-5 h-5" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-destructive text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full animate-in zoom-in">
                        {totalItems}
                      </span>
                    )}
                  </Button>
                </Link>
              </>
            )}

            {isAuthenticated && user?.role === 'staff' && (
              <>
                <NavLink href="/staff" icon={ClipboardList}>Orders Hub</NavLink>
                <NavLink href="/menu" icon={UtensilsCrossed}>Menu View</NavLink>
              </>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <>
                <NavLink href="/admin" icon={LayoutDashboard}>Dashboard</NavLink>
                <NavLink href="/display" icon={Contrast}>Live Contrast</NavLink>
              </>
            )}

            {isAuthenticated && (
              <div className="flex items-center gap-4 ml-4 pl-4 border-l">
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold text-foreground leading-none">{user?.name}</span>
                  <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
                </div>
                <Button variant="ghost" size="icon" onClick={logout} title="Logout" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
             {isAuthenticated && user?.role === 'student' && (
                <Link href="/cart" className="relative">
                  <Button variant="secondary" size="icon" className="rounded-xl h-10 w-10">
                    <ShoppingBag className="w-4 h-4" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-destructive text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                        {totalItems}
                      </span>
                    )}
                  </Button>
                </Link>
             )}
            <button className="p-2 text-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-background px-4 py-6 flex flex-col gap-4 shadow-xl">
           {!isAuthenticated && (
              <div className="grid grid-cols-2 gap-4">
                <Link href="/login" onClick={() => setMobileOpen(false)}><Button variant="outline" className="w-full">Log in</Button></Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}><Button className="w-full">Sign up</Button></Link>
              </div>
            )}

            {isAuthenticated && user?.role === 'student' && (
              <div className="flex flex-col gap-2">
                <NavLink href="/menu" icon={UtensilsCrossed}>Menu</NavLink>
                <NavLink href="/orders" icon={ClipboardList}>My Orders</NavLink>
                <NavLink href="/wallet" icon={Wallet}>Wallet</NavLink>
                <NavLink href="/feedback" icon={UtensilsCrossed}>Feedback</NavLink>
              </div>
            )}

            {isAuthenticated && user?.role === 'staff' && (
              <div className="flex flex-col gap-2">
                <NavLink href="/staff" icon={ClipboardList}>Orders Hub</NavLink>
                <NavLink href="/menu" icon={UtensilsCrossed}>Menu View</NavLink>
              </div>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <div className="flex flex-col gap-2">
                <NavLink href="/admin" icon={LayoutDashboard}>Dashboard</NavLink>
                <NavLink href="/display" icon={Contrast}>Live Contrast</NavLink>
              </div>
            )}

            {isAuthenticated && (
              <div className="pt-4 mt-2 border-t">
                <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { logout(); setMobileOpen(false); }}>
                  <LogOut className="w-5 h-5 mr-2" />
                  Logout ({user?.name})
                </Button>
              </div>
            )}
        </div>
      )}
    </header>
  );
}
