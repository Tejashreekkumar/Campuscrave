import { useGetOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button, Card, Badge } from "@/components/ui/shared";
import { formatCurrency, cn } from "@/lib/utils";
import { format } from "date-fns";
import { Loader2, ArrowRight, Receipt } from "lucide-react";

export default function OrdersList() {
  const { data: orders, isLoading } = useGetOrders();

  if (isLoading) {
    return <div className="flex-1 flex justify-center items-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'waiting': return 'warning';
      case 'preparing': return 'info';
      case 'ready': return 'success';
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="flex-1 bg-gray-50/50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-2">My Orders</h1>
        <p className="text-muted-foreground mb-8">Track your active orders and view your history.</p>

        {!orders || orders.length === 0 ? (
          <Card className="p-12 text-center flex flex-col items-center">
            <Receipt className="w-16 h-16 text-muted mb-4" />
            <h3 className="text-xl font-bold mb-2">No orders yet</h3>
            <p className="text-muted-foreground mb-6">You haven't placed any orders. Hungry?</p>
            <Link href="/menu"><Button>Order Food</Button></Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <Card key={order.id} className="p-0 hover:border-primary/30 transition-colors">
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row gap-6">
                  <div className="shrink-0 text-center sm:text-left">
                    <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">Token No.</p>
                    <div className="text-4xl font-display font-extrabold text-foreground">{order.tokenNumber}</div>
                    <div className="mt-3">
                      <Badge variant={getStatusColor(order.status) as any} className="uppercase text-[10px] tracking-wider px-3 py-1">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex-1 flex flex-col sm:border-l sm:pl-6 border-border">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">{format(new Date(order.createdAt), "MMM d, yyyy • h:mm a")}</p>
                        <p className="text-sm font-medium mt-1">Paid via {order.paymentMethod}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-display font-bold text-xl">{formatCurrency(order.totalPrice)}</p>
                      </div>
                    </div>
                    
                    <div className="text-sm font-medium text-foreground mb-4">
                      {order.items.map(i => `${i.quantity}x ${i.itemName}`).join(', ')}
                    </div>
                    
                    <div className="mt-auto flex justify-end">
                      <Link href={`/orders/${order.id}`}>
                        <Button variant="outline" size="sm" className="w-full sm:w-auto">
                          Track Order <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
