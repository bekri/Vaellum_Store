import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, Sparkles, ShieldCheck, Zap, Clock, ChevronDown } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/Button';
import { useCart } from '../context/CartContext';
import { FAQ } from '../components/FAQ';
import { fazerService } from '../services/fazerService';
import { Product } from '../types';

const CATEGORIES = [
  { name: 'Steam', domain: 'steampowered.com' },
  { name: 'PlayStation', domain: 'playstation.com' },
  { name: 'Xbox', domain: 'xbox.com' },
  { name: 'Nintendo', domain: 'nintendo.com' },
  { name: 'Gift Cards', domain: 'amazon.com' },
  { name: 'Top-ups', domain: 'roblox.com' },
];

export const Home: React.FC = () => {
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') ?? '';

  const [flashDeals, setFlashDeals] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [newReleases, setNewReleases] = useState<Product[]>([]);
  const [steamWalletProducts, setSteamWalletProducts] = useState<Product[]>([]);
  const [xboxGiftCardProducts, setXboxGiftCardProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [loadingAll, setLoadingAll] = useState(false);

      // Fetch from FazerCards API
      useEffect(() => {
        const fetchData = async () => {
          
          const fetchFlash = async () => {
            try {
              const keys = await fazerService.getGameKeys();
              // Flash deals usually have a discount, let's just show top 6
              setFlashDeals(keys.slice(0, 6));
            } catch (e) { console.error('Flash Deals Error:', e); }
          };

          const fetchTrending = async () => {
            try { setTrendingProducts(await fazerService.getTrendingGames('top_sellers')); } 
            catch (e) { console.error('Trending Error:', e); }
          };

          const fetchNewReleases = async () => {
            try { setNewReleases(await fazerService.getTrendingGames('new_releases')); }
            catch (e) { console.error('New Releases Error:', e); }
          };

          const fetchSteam = async () => {
            try {
              const products = await fazerService.getGiftCards('steam');
              const importantRegions = ['GLOBAL', 'Global', 'US', 'USA', 'EU', 'Europe', 'DE', 'GB', 'FR', 'ES', 'IT', 'CA', 'AU'];
              setSteamWalletProducts(products.filter(p => importantRegions.includes(p.region)));
            }
            catch (e) { console.error('Steam Cards Error:', e); }
          };

          const fetchXbox = async () => {
            try {
              const products = await fazerService.getGiftCards('xbox');
              const importantRegions = ['GLOBAL', 'Global', 'US', 'USA', 'EU', 'Europe', 'DE', 'GB', 'FR', 'ES', 'IT', 'CA', 'AU'];
              setXboxGiftCardProducts(products.filter(p => importantRegions.includes(p.region)));
            }
            catch (e) { console.error('Xbox Cards Error:', e); }
          };

          const fetchAll = async () => {
            try { setAllProducts(await fazerService.getAllProducts(1, 12)); } 
            catch (e) { console.error('All Products Error:', e); }
          };

          // Do not await them all! We want fast sections (Trending, Flash) 
          // to load instantly (1-2s) even if Giftcards take 20s to resolve.
          fetchFlash();
          fetchTrending();
          fetchNewReleases();
          fetchSteam();
          fetchXbox();
          fetchAll();
        };
        fetchData();
      }, []);

  const handleShowMore = async () => {
    setLoadingAll(true);
    const nextPage = page + 1;
    const moreProducts = await fazerService.getAllProducts(nextPage, 12);
    setAllProducts(prev => [...prev, ...moreProducts]);
    setPage(nextPage);
    setLoadingAll(false);
  };

  // Countdown Timer Logic
  const [timeLeft, setTimeLeft] = useState({
    hours: 4,
    minutes: 12,
    seconds: 39,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            }
          }
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (val: number) => val.toString().padStart(2, '0');

  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searchQuery) return;
    setSearching(true);
    fazerService.getAllProducts(1, 50).then(products => {
      const q = searchQuery.toLowerCase();
      setSearchResults(products.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.platform.toLowerCase().includes(q)
      ));
    }).finally(() => setSearching(false));
  }, [searchQuery]);

  if (searchQuery) {
    return (
      <div className="min-h-screen bg-black text-white pt-24 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="mb-2 text-3xl font-black tracking-tight">
            Results for &ldquo;{searchQuery}&rdquo;
          </h1>
          <p className="mb-10 text-zinc-500">{searching ? 'Searching...' : `${searchResults.length} product${searchResults.length !== 1 ? 's' : ''} found`}</p>
          {searching ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full min-h-[400px]" />
          ) : searchResults.length === 0 ? (
            <div className="py-24 text-center text-zinc-500">No products match your search.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {searchResults.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16 lg:pt-32 lg:pb-24">
        {/* Background Gradients */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />
        </div>

        <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400"
            >
              <Sparkles className="mr-2 h-3 w-3" />
              Instant Digital Delivery
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6 max-w-4xl text-5xl font-black tracking-tight sm:text-7xl lg:text-8xl"
            >
              Level Up Your <span className="text-emerald-500">Gaming</span> Experience.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-10 max-w-2xl text-lg text-zinc-400 sm:text-xl"
            >
              Vaellum is the world's most advanced storefront for digital game keys, gift cards, and top-ups. Zero inventory, instant delivery, guaranteed security.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0"
            >
              <Button size="lg" className="px-12">
                Browse Store
              </Button>
              <Button variant="outline" size="lg" className="px-12">
                How it Works
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Flash Deals Section */}
      <section className="py-12 bg-red-600/5 border-y border-red-600/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600 text-white shadow-lg shadow-red-600/20">
                <Zap className="h-6 w-6 fill-current" />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight uppercase italic">Flash Deals</h2>
                <div className="flex items-center text-red-500 font-mono font-bold">
                  <Clock className="mr-2 h-4 w-4" />
                  🔥 Sale ends in {formatTime(timeLeft.hours)}:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm" className="border-red-600/20 text-red-500 hover:bg-red-600 hover:text-white">
              View All Deals
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full justify-items-center">
            {(flashDeals || []).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-b border-white/5 bg-zinc-950/50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Zap, title: 'Instant Delivery', desc: 'Codes delivered in seconds.' },
              { icon: ShieldCheck, title: 'Safe & Secure', desc: '3DS & Fraud protection.' },
              { icon: TrendingUp, title: 'Best Prices', desc: 'Dynamic margin capture.' },
              { icon: Sparkles, title: '24/7 Support', desc: 'Always here to help.' },
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 border border-white/5 text-emerald-500">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-1 text-sm font-bold text-white">{feature.title}</h3>
                <p className="text-xs text-zinc-500">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <div className="mb-2 flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Trending Now</h2>
              </div>
              <p className="text-zinc-500">The most popular digital keys from Steam Top Sellers.</p>
            </div>
            <Button variant="ghost" size="sm" className="text-emerald-500">
              View All
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full justify-items-center">
            {(trendingProducts || []).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Popular New Releases Section */}
      <section className="py-20 bg-zinc-950/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <div className="mb-2 flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-blue-500" />
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">Popular New Releases</h2>
              </div>
              <p className="text-zinc-500">Freshly released games now available in stock.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full justify-items-center">
            {(newReleases || []).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Steam Wallet Cards Section */}
      <section className="py-20 bg-zinc-950/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="mb-2 text-3xl font-black tracking-tight sm:text-4xl">Steam Wallet Cards</h2>
              <p className="text-zinc-500">Add funds to your Steam account instantly.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full justify-items-center">
            {(steamWalletProducts || []).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Xbox Gift Cards Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="mb-2 text-3xl font-black tracking-tight sm:text-4xl">Xbox Gift Cards</h2>
              <p className="text-zinc-500">The best way to buy games and subscriptions on Xbox.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full justify-items-center">
            {(xboxGiftCardProducts || []).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 bg-zinc-950/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="mb-2 text-3xl font-black tracking-tight sm:text-4xl">Shop by Category</h2>
            <p className="text-zinc-500">Find exactly what you're looking for.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.name}
                whileHover={{ scale: 1.02 }}
                className="group relative flex flex-col h-40 items-center justify-center overflow-hidden rounded-2xl bg-zinc-900 border border-white/5 cursor-pointer"
              >
                <div className="absolute inset-0 z-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <img 
                  src={`https://www.google.com/s2/favicons?domain=${cat.domain}&sz=64`} 
                  alt={cat.name} 
                  className="w-12 h-12 object-contain mb-3 grayscale group-hover:grayscale-0 transition-all"
                  referrerPolicy="no-referrer"
                />
                <span className="relative z-10 text-sm font-bold text-white uppercase tracking-widest">{cat.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* All Products Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="mb-2 text-3xl font-black tracking-tight sm:text-4xl">All Products</h2>
              <p className="text-zinc-500">Explore our full catalog of digital keys.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 w-full justify-items-center">
            {(allProducts || []).map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>

          <div className="mt-16 flex justify-center">
            <Button 
              variant="outline" 
              size="lg" 
              className="px-12 border-white/10 hover:border-emerald-500/50"
              onClick={handleShowMore}
              disabled={loadingAll}
            >
              {loadingAll ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <ChevronDown className="mr-2 h-5 w-5" />
                  Show More Games
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQ />

      {/* Footer */}
      <footer className="border-t border-white/5 bg-zinc-950 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-4">
            <div className="col-span-2">
              <Link to="/" className="mb-6 flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                  <span className="text-xl font-black text-black">V</span>
                </div>
                <span className="text-xl font-bold tracking-tighter text-white">Vaellum</span>
              </Link>
              <p className="mb-8 max-w-sm text-sm text-zinc-500">
                Vaellum is a high-performance, automated e-commerce platform selling digital game codes, gift cards, and in-app top-ups.
              </p>
            </div>
            <div>
              <h4 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">Platform</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><Link to="/" className="hover:text-emerald-400">Home</Link></li>
                <li><Link to="/store" className="hover:text-emerald-400">Store</Link></li>
                <li><Link to="/support" className="hover:text-emerald-400">Support</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">Legal</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><Link to="/terms" className="hover:text-emerald-400">Terms of Service</Link></li>
                <li><Link to="/privacy" className="hover:text-emerald-400">Privacy Policy</Link></li>
                <li><Link to="/refund" className="hover:text-emerald-400">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-16 border-t border-white/5 pt-8 text-center text-xs text-zinc-600">
            © 2026 Vaellum. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
