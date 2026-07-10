import { useGetOrder } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { Button, Card, Badge } from "@/components/ui/shared";
import { formatCurrency, cn } from "@/lib/utils";
import { Loader2, ArrowLeft, CheckCircle2, Clock, ChefHat, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";

const STEPS = [
  { id: 'waiting', label: 'Order Placed', icon: Clock },
  { id: 'preparing', label: 'Preparing', icon: ChefHat },
  { id: 'ready', label: 'Ready for Pickup', icon: ShoppingBag },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
];

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const orderId = parseInt(params?.id || "0");
  
  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { queryKey: ["order", orderId], refetchInterval: 5000 } // Poll every 5s for status updates
  });

  if (isLoading) return <div className="flex-1 flex justify-center items-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!order) return <div className="p-8 text-center">Order not found</div>;

  const currentStepIndex = STEPS.findIndex(s => s.id === order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="flex-1 bg-gray-50/50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/orders" className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Orders
        </Link>

        <Card className="overflow-hidden border-none shadow-xl relative">
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-primary to-accent z-0" />
          
          <div className="relative z-10 pt-16 px-6 sm:px-10 pb-10 text-center">
            <div className="bg-white w-24 h-24 mx-auto rounded-2xl shadow-lg flex flex-col items-center justify-center border mb-6 transform -rotate-3 hover:rotate-0 transition-transform">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Token</span>
              <span className="text-4xl font-display font-extrabold text-foreground leading-none">{order.tokenNumber}</span>
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-2">Order #{order.id}</h1>
            
            {isCancelled ? (
              <Badge variant="destructive" className="px-4 py-1.5 text-sm uppercase tracking-widest">Cancelled</Badge>
            ) : (
              <div className="mt-12 text-left">
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-[1.1rem] top-2 bottom-6 w-1 bg-border rounded-full z-0" />
                  <div 
                    className="absolute left-[1.1rem] top-2 w-1 bg-primary rounded-full z-0 transition-all duration-1000 ease-out"
                    style={{ height: `${currentStepIndex >= 0 ? (currentStepIndex / (STEPS.length - 1)) * 100 : 0}%` }}
                  />

                  {STEPS.map((step, idx) => {
                    const isCompleted = currentStepIndex >= idx;
                    const isCurrent = currentStepIndex === idx;
                    
                    return (
                      <div key={step.id} className="relative z-10 flex gap-6 mb-8 last:mb-0">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors duration-500",
                          isCompleted ? "bg-primary text-white shadow-md shadow-primary/30" : "bg-white border-2 border-border text-muted-foreground"
                        )}>
                          <step.icon className={cn("w-5 h-5", isCurrent && "animate-pulse")} />
                        </div>
                        <div className="pt-2">
                          <h4 className={cn("font-bold text-lg", isCompleted ? "text-foreground" : "text-muted-foreground")}>{step.label}</h4>
                          {isCurrent && <p className="text-sm text-primary font-medium mt-1">We are currently at this step.</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          
          <div className="border-t bg-gray-50/50 p-6 sm:p-10">
            <h3 className="font-bold text-lg mb-4">Order Details</h3>
            <div className="space-y-4">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between font-medium">
                  <span>{item.quantity}x {item.itemName}</span>
                  <span>{formatCurrency(item.itemPrice * item.quantity)}</span>
                </div>
              ))}
              <div className="pt-4 border-t flex justify-between items-center">
                <span className="text-muted-foreground font-semibold">Total Paid ({order.paymentMethod})</span>
                <span className="text-xl font-display font-bold text-primary">{formatCurrency(order.totalPrice)}</span>
              </div>
            </div>
            
            {order.status === 'completed' && (
              <div className="mt-8 text-center">
                <Link href="/feedback">
                  <Button variant="outline" className="w-full bg-white">Leave Feedback</Button>
                </Link>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
