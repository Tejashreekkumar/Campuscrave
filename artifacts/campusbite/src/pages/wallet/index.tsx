import { useState } from "react";
import { useGetWalletBalance, useRechargeWallet } from "@workspace/api-client-react";
import { Button, Card, Input } from "@/components/ui/shared";
import { formatCurrency } from "@/lib/utils";
import { Wallet, Plus, CreditCard, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/store/auth-context";

export default function WalletPage() {
  const { data: wallet, isLoading, refetch } = useGetWalletBalance();
  const rechargeMutation = useRechargeWallet();
  const { user } = useAuth();
  
  const [amount, setAmount] = useState<number>(100);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleRecharge = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await rechargeMutation.mutateAsync({ data: { amount } });
      await refetch();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Recharge failed", error);
    }
  };

  if (isLoading) return <div className="flex-1 flex justify-center items-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="flex-1 bg-gray-50/50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">Campus Wallet</h1>

        <div className="grid md:grid-cols-2 gap-8">
          <Card className="p-8 bg-gradient-to-br from-gray-900 to-gray-800 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-white/70 mb-8">
                <Wallet className="w-5 h-5" />
                <span className="font-semibold tracking-wider uppercase text-sm">Available Balance</span>
              </div>
              <div className="text-5xl font-display font-bold mb-8">{formatCurrency(wallet?.balance || 0)}</div>
              
              <div className="flex justify-between items-end mt-auto">
                <div>
                  <p className="text-xs text-white/50 uppercase tracking-widest mb-1">Card Holder</p>
                  <p className="font-semibold tracking-wide">{user?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/50 uppercase tracking-widest mb-1">Status</p>
                  <p className="font-semibold text-success flex items-center gap-1"><CheckCircle2 className="w-4 h-4"/> Active</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Plus className="w-5 h-5 text-primary"/> Quick Recharge</h2>
            
            {showSuccess && (
              <div className="mb-6 bg-success/10 text-success p-4 rounded-xl flex items-center gap-3 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                Successfully recharged {formatCurrency(amount)}
              </div>
            )}

            <form onSubmit={handleRecharge} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Select Amount</label>
                <div className="grid grid-cols-3 gap-3">
                  {[100, 200, 500].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt)}
                      className={`py-3 rounded-xl font-bold border-2 transition-all ${amount === amt ? 'border-primary bg-primary/5 text-primary' : 'border-border text-foreground hover:border-primary/30'}`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Custom Amount (₹100 - ₹500)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₹</span>
                  <Input 
                    type="number" 
                    min="100" 
                    max="500" 
                    required 
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="pl-8 font-bold text-lg"
                  />
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" isLoading={rechargeMutation.isPending}>
                <CreditCard className="w-5 h-5 mr-2" /> Pay securely
              </Button>
              <p className="text-center text-xs text-muted-foreground mt-2">Payments are processed securely via UPI</p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
