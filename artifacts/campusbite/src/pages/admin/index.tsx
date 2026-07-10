import { useState } from "react";
import { useGetAdminStats, useGetMenuItems, useGetUsers, useCreateMenuItem, useUpdateMenuItem, useDeleteMenuItem } from "@workspace/api-client-react";
import { Button, Card, Badge, Input } from "@/components/ui/shared";
import { formatCurrency } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { LayoutDashboard, UtensilsCrossed, Users, Plus, Pencil, Trash2 } from "lucide-react";

export default function AdminDashboard() {
  const [tab, setTab] = useState<'overview' | 'menu' | 'users'>('overview');
  
  const { data: stats } = useGetAdminStats();
  const { data: menuItems, refetch: refetchMenu } = useGetMenuItems();
  const { data: users } = useGetUsers();

  const createMenu = useCreateMenuItem();
  const updateMenu = useUpdateMenuItem();
  const deleteMenu = useDeleteMenuItem();

  const handleToggleAvailable = async (id: number, current: boolean) => {
    await updateMenu.mutateAsync({ itemId: id, data: { available: !current }});
    refetchMenu();
  };

  const handleAddDemoItem = async () => {
    await createMenu.mutateAsync({ data: { name: "New Special Item", price: 99, category: "lunch", description: "Added from admin panel" }});
    refetchMenu();
  };

  return (
    <div className="flex-1 bg-gray-50/50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r hidden md:block">
        <div className="p-6">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Admin Panel</h2>
          <nav className="space-y-1">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
              { id: 'menu', icon: UtensilsCrossed, label: 'Menu Management' },
              { id: 'users', icon: Users, label: 'Users' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${tab === item.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'}`}
              >
                <item.icon className="w-5 h-5" /> {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 h-[calc(100vh-80px)] overflow-y-auto">
        {tab === 'overview' && stats && (
          <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div>
              <h1 className="text-3xl font-display font-bold">Dashboard Overview</h1>
              <p className="text-muted-foreground">Welcome back, Admin. Here's what's happening today.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="p-6 bg-primary text-white border-none shadow-lg shadow-primary/20">
                <p className="text-white/80 text-sm font-semibold uppercase tracking-wider mb-2">Revenue</p>
                <p className="text-4xl font-display font-bold">{formatCurrency(stats.totalRevenue)}</p>
              </Card>
              <Card className="p-6">
                <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-2">Total Orders</p>
                <p className="text-4xl font-display font-bold text-foreground">{stats.totalOrders}</p>
              </Card>
              <Card className="p-6">
                <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-2">Pending Orders</p>
                <p className="text-4xl font-display font-bold text-warning">{stats.pendingOrders}</p>
              </Card>
              <Card className="p-6">
                <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-2">Total Users</p>
                <p className="text-4xl font-display font-bold text-info">{stats.totalUsers}</p>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="font-bold text-lg mb-6">Popular Items by Order Volume</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.popularItems}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}/>
                    <Bar dataKey="orderCount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}

        {tab === 'menu' && (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-display font-bold">Menu Management</h1>
              <Button onClick={handleAddDemoItem}><Plus className="w-4 h-4 mr-2" /> Add Item</Button>
            </div>
            
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 border-b text-muted-foreground font-semibold uppercase tracking-wider text-xs">
                    <tr>
                      <th className="px-6 py-4">Item Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {menuItems?.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4 font-semibold">{item.name}</td>
                        <td className="px-6 py-4 capitalize">{item.category}</td>
                        <td className="px-6 py-4 font-display text-primary font-bold">{formatCurrency(item.price)}</td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleToggleAvailable(item.id, item.available)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${item.available ? 'bg-success/15 text-success hover:bg-success/30' : 'bg-destructive/15 text-destructive hover:bg-destructive/30'}`}
                          >
                            {item.available ? 'Available' : 'Out of Stock'}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground"><Pencil className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10" onClick={async () => { await deleteMenu.mutateAsync({itemId: item.id}); refetchMenu(); }}><Trash2 className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {tab === 'users' && (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4">
            <h1 className="text-3xl font-display font-bold mb-8">User Directory</h1>
            <Card className="overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b text-muted-foreground font-semibold uppercase tracking-wider text-xs">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Wallet Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users?.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-semibold">{u.name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{u.email}</td>
                      <td className="px-6 py-4"><Badge variant="outline" className="capitalize">{u.role}</Badge></td>
                      <td className="px-6 py-4 font-display font-bold text-primary">{formatCurrency(u.walletBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
