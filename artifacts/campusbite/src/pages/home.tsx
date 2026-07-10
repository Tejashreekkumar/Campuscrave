import { Link } from "wouter";
import { Button, Card } from "@/components/ui/shared";
import { ArrowRight, Clock, QrCode, Smartphone, Wallet, Star } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-secondary/50 z-10" />
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-semibold mb-6">
                <Star className="w-4 h-4 text-primary fill-primary" />
                SKPFGC - Vidyavardhaka Sangha
              </div>
              <h1 className="text-5xl lg:text-7xl font-display font-extrabold text-foreground leading-[1.1] mb-6">
                Skip the line.<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                  Savor your time.
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                CampusBite brings your college canteen to your phone. Pre-order meals, pay with your campus wallet, and track your food in real-time.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/login">
                  <Button size="lg" className="w-full sm:w-auto text-lg group">
                    Order Now
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/menu">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg bg-background">
                    Browse Menu
                  </Button>
                </Link>
              </div>
              
              <div className="mt-12 flex items-center gap-8 text-sm font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center text-success">
                    <Clock className="w-5 h-5" />
                  </div>
                  Save 20+ mins daily
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Wallet className="w-5 h-5" />
                  </div>
                  Cashless payments
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative lg:h-[600px] flex items-center justify-center"
            >
              {/* landing page hero delicious indian thali or street food */}
              <div className="relative w-full max-w-md aspect-[4/5] rounded-[2.5rem] overflow-hidden card-shadow border-[8px] border-white z-10 bg-secondary">
                <img 
                  src="https://pixabay.com/get/g4acf0841c85df4ba1ac2e7cfb3511805e3860a35295093c067afb1582124dd1506e485067c3856c3b8a77a7a033ba328f5a32338aac391eece9d7a188eaba1e2_1280.jpg" 
                  alt="Delicious Campus Food"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="flex gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-sm font-semibold">Popular</span>
                    <span className="px-3 py-1 rounded-full bg-primary text-sm font-semibold">Ready in 5m</span>
                  </div>
                  <h3 className="text-2xl font-display font-bold">Masala Dosa Combo</h3>
                  <p className="text-white/80 mt-1">₹45 • Bestseller</p>
                </div>
              </div>
              
              {/* Floating element 1 */}
              <Card className="absolute -left-12 top-1/4 p-4 z-20 hidden md:flex items-center gap-4 animate-in slide-in-from-left-8 duration-700">
                <div className="w-12 h-12 bg-success/15 rounded-full flex items-center justify-center text-success">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">Order #104 Ready!</p>
                  <p className="text-xs text-muted-foreground">Pick up at Counter 2</p>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-foreground mb-4">Smarter Canteen Experience</h2>
            <p className="text-lg text-muted-foreground">Everything you need to grab a quick bite between classes without the hassle.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: QrCode, title: "Digital Token System", desc: "No more lost paper receipts. Get your token number straight on your phone." },
              { icon: Wallet, title: "Campus Wallet", desc: "Top up your wallet once and pay instantly with zero transaction failures." },
              { icon: Clock, title: "Live Order Tracking", desc: "Know exactly when your food goes from preparing to ready for pickup." },
            ].map((feature, i) => (
              <Card key={i} className="p-8 text-center hover:-translate-y-1 transition-transform duration-300">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
