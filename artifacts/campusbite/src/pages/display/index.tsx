import { useGetReadyOrders } from "@workspace/api-client-react";
import { UtensilsCrossed, BellRing } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function TokenDisplay() {
  const { data: readyOrders } = useGetReadyOrders({ query: { queryKey: ["readyOrders"], refetchInterval: 5000 }});
  const [lastAnnounced, setLastAnnounced] = useState<number | null>(null);

  // Play a gentle sound when a new order appears (simulated via visual bell for now)
  useEffect(() => {
    if (readyOrders && readyOrders.length > 0) {
      const latest = readyOrders[0].tokenNumber;
      if (latest !== lastAnnounced) {
        setLastAnnounced(latest);
        // would play audio here: new Audio('/ding.mp3').play()
      }
    }
  }, [readyOrders, lastAnnounced]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col p-8 font-sans overflow-hidden">
      <header className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <UtensilsCrossed className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-5xl font-display font-extrabold tracking-tight">CampusBite</h1>
            <p className="text-xl text-white/60">Ready for Pickup</p>
          </div>
        </div>
        <div className="text-3xl font-display font-bold bg-white/10 px-6 py-3 rounded-xl">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center relative">
        {(!readyOrders || readyOrders.length === 0) ? (
          <div className="text-center opacity-30 animate-pulse">
            <UtensilsCrossed className="w-32 h-32 mx-auto mb-8" />
            <h2 className="text-4xl font-bold">Preparing delicious food...</h2>
          </div>
        ) : (
          <div className="w-full max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            <AnimatePresence>
              {readyOrders.map((order, i) => (
                <motion.div 
                  key={`${order.tokenNumber}-${i}`}
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
                  transition={{ type: "spring", bounce: 0.4 }}
                  className="bg-gradient-to-br from-primary to-accent rounded-[3rem] p-1 shadow-2xl shadow-primary/20 aspect-square"
                >
                  <div className="bg-gray-900 rounded-[2.8rem] w-full h-full flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5" />
                    {i === 0 && (
                      <motion.div 
                        animate={{ rotate: [0, -10, 10, -10, 10, 0] }} 
                        transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }}
                        className="absolute top-6 right-6 text-primary"
                      >
                        <BellRing className="w-8 h-8" />
                      </motion.div>
                    )}
                    <span className="text-2xl text-white/50 font-bold uppercase tracking-widest mb-2 z-10">Token</span>
                    <span className="text-8xl md:text-9xl font-display font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 z-10 leading-none mb-4">
                      {order.tokenNumber}
                    </span>
                    <span className="text-xl font-medium text-white/80 z-10 truncate w-full px-4">{order.userName}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
      
      <footer className="mt-12 text-center text-white/30 text-lg font-medium tracking-widest uppercase">
        Please proceed to the pickup counter
      </footer>
    </div>
  );
}
