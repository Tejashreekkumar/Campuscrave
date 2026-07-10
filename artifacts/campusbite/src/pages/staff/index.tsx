import { useState } from "react";
import { useGetOrders, useUpdateOrderStatus, UpdateOrderStatusRequestStatus } from "@workspace/api-client-react";
import { Button, Card, Badge } from "@/components/ui/shared";
import { Clock, ChefHat, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function StaffDashboard() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data: orders, refetch } = useGetOrders({ status: statusFilter !== "all" ? statusFilter : undefined }, { query: { queryKey: ["orders", statusFilter], refetchInterval: 10000 }});
  const updateStatus = useUpdateOrderStatus();

  const handleUpdate = async (orderId: number, status: UpdateOrderStatusRequestStatus) => {
    await updateStatus.mutateAsync({ orderId, data: { status } });
    refetch();
  };

  const activeOrders = orders?.filter(o => o.status !== 'completed' && o.status !== 'cancelled') || [];

  return (
    <div className="flex-1 bg-gray-50/50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Kitchen Hub</h1>
            <p className="text-muted-foreground mt-1">{activeOrders.length} active orders need attention.</p>
          </div>
          <div className="flex gap-2">
            {['all', 'waiting', 'preparing', 'ready'].map(filter => (
              <Button 
                key={filter}
                variant={statusFilter === filter ? 'primary' : 'outline'}
                size="sm"
                className="capitalize"
                onClick={() => setStatusFilter(filter)}
              >
                {filter}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {orders?.map(order => (
            <Card key={order.id} className={`p-0 overflow-hidden border-2 ${order.status === 'waiting' ? 'border-warning/50' : order.status === 'preparing' ? 'border-info/50' : 'border-border'}`}>
              <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg border shadow-sm flex items-center justify-center font-display font-bold text-lg">
                    {order.tokenNumber}
                  </div>
                  <div>
                    <p className="font-bold leading-tight">{order.userName}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(order.createdAt), "h:mm a")}</p>
                  </div>
                </div>
                <Badge variant={order.status === 'waiting' ? 'warning' : order.status === 'preparing' ? 'warning' : order.status === 'ready' ? 'success' : 'default'} className="uppercase">
                  {order.status}
                </Badge>
              </div>
              
              <div className="p-4">
                <ul className="space-y-2 mb-6">
                  {order.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between font-medium text-sm">
                      <span><span className="text-primary mr-2">{i.quantity}x</span> {i.itemName}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-2 gap-2 mt-auto">
                  {order.status === 'waiting' && (
                    <>
                      <Button onClick={() => handleUpdate(order.id, 'preparing')} className="col-span-2 bg-info hover:bg-info/90 text-white shadow-info/20">
                        <ChefHat className="w-4 h-4 mr-2" /> Start Preparing
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleUpdate(order.id, 'cancelled')} className="col-span-2 text-destructive">Cancel Order</Button>
                    </>
                  )}
                  {order.status === 'preparing' && (
                    <Button onClick={() => handleUpdate(order.id, 'ready')} className="col-span-2 bg-success hover:bg-success/90 text-white shadow-success/20">
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Ready
                    </Button>
                  )}
                  {order.status === 'ready' && (
                    <Button onClick={() => handleUpdate(order.id, 'completed')} variant="outline" className="col-span-2">
                      Handed Over
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
