import { useState } from "react";
import { useGetMenuItems } from "@workspace/api-client-react";
import { useCart } from "@/store/cart-context";
import { Button, Card, Badge } from "@/components/ui/shared";
import { formatCurrency, cn } from "@/lib/utils";
import { Plus, Flame, Loader2, Search } from "lucide-react";
import { useAuth } from "@/store/auth-context";
import { Link } from "wouter";

const CATEGORIES = ["All", "Breakfast", "Lunch", "Snacks", "Beverages"];

export default function Menu() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  
  const { data: menuItems, isLoading } = useGetMenuItems();
  const { addItem, items: cartItems } = useCart();
  const { user } = useAuth();

  const filteredItems = menuItems?.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  }) || [];

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50/50 pb-24">
      {/* Menu Header */}
      <div className="bg-white border-b sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">Canteen Menu</h1>
              <p className="text-muted-foreground mt-1">Freshly prepared, just for you.</p>
            </div>
            <div className="relative max-w-md w-full md:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input 
                type="text"
                placeholder="Search food..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              />
            </div>
          </div>

          {/* Categories */}
          <div className="flex overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 gap-2 hide-scrollbar">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-bold transition-all",
                  activeCategory === cat 
                    ? "bg-foreground text-background shadow-md"
                    : "bg-secondary text-secondary-foreground hover:bg-border"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-bold text-foreground">No items found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search or category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map(item => {
              const cartQ = cartItems.find(i => i.id === item.id)?.quantity || 0;
              return (
                <Card key={item.id} className="flex flex-col h-full hover:shadow-lg transition-shadow group border-transparent hover:border-primary/20">
                  <div className="aspect-[4/3] bg-secondary relative overflow-hidden flex items-center justify-center text-4xl">
                    {/* Fallback emoji based on category if no image */}
                    {item.category === 'beverages' ? '🥤' : item.category === 'snacks' ? '🍔' : '🍛'}
                    
                    {item.popular && (
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-orange-600 flex items-center gap-1 shadow-sm">
                        <Flame className="w-3 h-3 fill-current" /> Bestseller
                      </div>
                    )}
                    {!item.available && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                        <Badge variant="destructive" className="text-sm px-3 py-1">Out of stock</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-2 gap-2">
                      <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{item.name}</h3>
                      <span className="font-display font-bold text-lg text-primary">{formatCurrency(item.price)}</span>
                    </div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{item.description}</p>
                    )}
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <Badge variant="outline" className="capitalize">{item.category}</Badge>
                      
                      {user?.role === 'student' && item.available && (
                        <Button 
                          size="sm" 
                          onClick={() => addItem(item)}
                          className={cn("rounded-full px-4", cartQ > 0 && "bg-success hover:bg-success text-white shadow-success/20")}
                        >
                          {cartQ > 0 ? `${cartQ} in Cart` : <><Plus className="w-4 h-4 mr-1" /> Add</>}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Checkout Bar for Mobile */}
      {cartItems.length > 0 && user?.role === 'student' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-40 md:hidden animate-in slide-in-from-bottom-full">
          <Link href="/cart">
            <Button size="lg" className="w-full flex justify-between px-6">
              <span className="flex items-center gap-2">
                <span className="bg-white/20 px-2 py-0.5 rounded text-sm">{cartItems.length} items</span>
              </span>
              <span>Checkout →</span>
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
