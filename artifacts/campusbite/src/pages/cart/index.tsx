import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useCart } from "@/store/cart-context";
import { useCreateOrder, CreateOrderRequestPaymentMethod, useGetWalletBalance } from "@workspace/api-client-react";
import { Button, Card, Badge } from "@/components/ui/shared";
import { formatCurrency } from "@/lib/utils";
import { ArrowLeft, Minus, Plus, Trash2, Wallet, Smartphone, Banknote, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Cart() {
  const { items, updateQuantity, removeItem, totalPrice, totalItems, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<CreateOrderRequestPaymentMethod>("wallet");
  const [, setLocation] = useLocation();
  const { data: wallet } = useGetWalletBalance();
  
  const createOrder = useCreateOrder();

  const handleCheckout = async () => {
    if (items.length === 0) return;
    
    try {
      const order = await createOrder.mutateAsync({
        data: {
          items: items.map(i => ({ menuItemId: i.id, quantity: i.quantity })),
          paymentMethod
        }
      });
      clearCart();
      setLocation(`/orders/${order.id}`);
    } catch (error) {
      console.error(error);
    }
  };

  const isWalletInsufficient = paymentMethod === 'wallet' && (wallet?.balance || 0) < totalPrice;

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mb-6">
          <span className="text-4xl">🛒</span>
        </div>
        <h2 className="text-2xl font-display font-bold text-foreground mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8 max-w-md">Looks like you haven't added any delicious food to your cart yet.</p>
        <Link href="/menu"><Button size="lg">Browse Menu</Button></Link>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50/50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/menu" className="p-2 hover:bg-black/5 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-3xl font-display font-bold text-foreground">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-6 flex items-center justify-between">
                Order Items
                <Badge variant="outline">{totalItems} items</Badge>
              </h2>
              
              <div className="space-y-6 divide-y divide-border">
                {items.map(item => (
                  <div key={item.id} className="flex gap-4 pt-6 first:pt-0">
                    <div className="w-20 h-20 bg-secondary rounded-xl flex items-center justify-center text-3xl shrink-0">
                       {item.category === 'beverages' ? '🥤' : '🍛'}
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h3 className="font-bold text-foreground text-lg">{item.name}</h3>
                          <p className="text-muted-foreground text-sm font-medium">{formatCurrency(item.price)} each</p>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-destructive p-2 rounded-full hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-3 bg-secondary rounded-lg p-1">
                          <button 
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-8 h-8 flex items-center justify-center bg-white rounded-md shadow-sm hover:text-primary transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-4 text-center font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-8 h-8 flex items-center justify-center bg-white rounded-md shadow-sm hover:text-primary transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="font-display font-bold text-lg">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-6">Payment Method</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { id: 'wallet', icon: Wallet, label: 'Campus Wallet', desc: `Bal: ${formatCurrency(wallet?.balance || 0)}` },
                  { id: 'upi', icon: Smartphone, label: 'UPI / Cards', desc: 'Pay online' },
                  { id: 'cash', icon: Banknote, label: 'Pay at Counter', desc: 'Cash only' },
                ].map(method => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id as CreateOrderRequestPaymentMethod)}
                    className={cn(
                      "flex flex-col items-center p-4 rounded-xl border-2 transition-all",
                      paymentMethod === method.id 
                        ? "border-primary bg-primary/5 shadow-sm" 
                        : "border-border hover:border-primary/30 hover:bg-black/5"
                    )}
                  >
                    <method.icon className={cn("w-6 h-6 mb-2", paymentMethod === method.id ? "text-primary" : "text-muted-foreground")} />
                    <span className="font-bold text-sm mb-1">{method.label}</span>
                    <span className="text-xs text-muted-foreground">{method.desc}</span>
                  </button>
                ))}
              </div>

              {isWalletInsufficient && (
                <div className="mt-4 bg-destructive/10 text-destructive p-3 rounded-lg flex items-start gap-3 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="font-bold">Insufficient Wallet Balance</p>
                    <p className="mt-1 text-destructive/80">Please recharge your wallet or choose another payment method.</p>
                    <Link href="/wallet"><Button variant="outline" size="sm" className="mt-2 bg-white">Recharge Now</Button></Link>
                  </div>
                </div>
              )}
              {createOrder.isError && (
                 <div className="mt-4 bg-destructive/10 text-destructive p-3 rounded-lg flex items-center gap-3 text-sm">
                 <AlertCircle className="w-5 h-5 shrink-0" />
                 <p>Failed to place order. Please try again.</p>
               </div>
              )}
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h2 className="text-xl font-bold mb-6">Order Summary</h2>
              
              <div className="space-y-4 text-sm mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Taxes & Fees</span>
                  <span>{formatCurrency(0)}</span>
                </div>
                <div className="pt-4 border-t flex justify-between items-center">
                  <span className="text-lg font-bold text-foreground">Total</span>
                  <span className="text-2xl font-display font-bold text-primary">{formatCurrency(totalPrice)}</span>
                </div>
              </div>

              <Button 
                size="lg" 
                className="w-full text-lg" 
                onClick={handleCheckout}
                disabled={isWalletInsufficient}
                isLoading={createOrder.isPending}
              >
                Place Order
              </Button>
              <p className="text-center text-xs text-muted-foreground mt-4">
                By placing this order, you agree to our terms of service.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
