import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Star, ShoppingCart, Globe, Monitor, ShieldCheck, Zap, ArrowLeft, Info, ChevronDown, ChevronRight } from 'lucide-react';
import { fazerService } from '../services/fazerService';
import { Button } from '../components/Button';
import { useCart } from '../context/CartContext';
import { Product } from '../types';

const COUNTRY_MAP: Record<string, { name: string; region: string }> = {
  // Europe
  'DE': { name: 'Germany', region: 'Europe' },
  'GB': { name: 'United Kingdom', region: 'Europe' },
  'PL': { name: 'Poland', region: 'Europe' },
  'CH': { name: 'Switzerland', region: 'Europe' },
  'NO': { name: 'Norway', region: 'Europe' },
  'FR': { name: 'France', region: 'Europe' },
  'IT': { name: 'Italy', region: 'Europe' },
  'ES': { name: 'Spain', region: 'Europe' },
  'UA': { name: 'Ukraine', region: 'Europe' },
  'TR': { name: 'Turkey', region: 'Europe' },
  'RU': { name: 'Russia', region: 'Europe' },
  'BY': { name: 'Belarus', region: 'Europe' },
  'EU': { name: 'Europe', region: 'Europe' },
  'AT': { name: 'Austria', region: 'Europe' },
  'BE': { name: 'Belgium', region: 'Europe' },
  'NL': { name: 'Netherlands', region: 'Europe' },
  'SE': { name: 'Sweden', region: 'Europe' },
  'FI': { name: 'Finland', region: 'Europe' },
  'DK': { name: 'Denmark', region: 'Europe' },
  'IE': { name: 'Ireland', region: 'Europe' },
  'PT': { name: 'Portugal', region: 'Europe' },
  'GR': { name: 'Greece', region: 'Europe' },
  // Americas
  'US': { name: 'United States', region: 'Americas' },
  'CA': { name: 'Canada', region: 'Americas' },
  'BR': { name: 'Brazil', region: 'Americas' },
  'MX': { name: 'Mexico', region: 'Americas' },
  'AR': { name: 'Argentina', region: 'Americas' },
  'CL': { name: 'Chile', region: 'Americas' },
  'CO': { name: 'Colombia', region: 'Americas' },
  'PE': { name: 'Peru', region: 'Americas' },
  'UY': { name: 'Uruguay', region: 'Americas' },
  'CR': { name: 'Costa Rica', region: 'Americas' },
  // Asia / Oceania
  'JP': { name: 'Japan', region: 'Asia' },
  'KR': { name: 'South Korea', region: 'Asia' },
  'CN': { name: 'China', region: 'Asia' },
  'IN': { name: 'India', region: 'Asia' },
  'ID': { name: 'Indonesia', region: 'Asia' },
  'VN': { name: 'Vietnam', region: 'Asia' },
  'PH': { name: 'Philippines', region: 'Asia' },
  'MY': { name: 'Malaysia', region: 'Asia' },
  'TH': { name: 'Thailand', region: 'Asia' },
  'HK': { name: 'Hong Kong', region: 'Asia' },
  'TW': { name: 'Taiwan', region: 'Asia' },
  'SG': { name: 'Singapore', region: 'Asia' },
  'PK': { name: 'Pakistan', region: 'Asia' },
  'KZ': { name: 'Kazakhstan', region: 'Asia' },
  'UZ': { name: 'Uzbekistan', region: 'Asia' },
  'AU': { name: 'Australia', region: 'Oceania' },
  'NZ': { name: 'New Zealand', region: 'Oceania' },
  // ME / Africa
  'AE': { name: 'UAE', region: 'ME / Africa' },
  'SA': { name: 'Saudi Arabia', region: 'ME / Africa' },
  'QA': { name: 'Qatar', region: 'ME / Africa' },
  'KW': { name: 'Kuwait', region: 'ME / Africa' },
  'IL': { name: 'Israel', region: 'ME / Africa' },
  'ZA': { name: 'South Africa', region: 'ME / Africa' },
  'EG': { name: 'Egypt', region: 'ME / Africa' },
  'NG': { name: 'Nigeria', region: 'ME / Africa' },
  'GLOBAL': { name: 'Global', region: 'Global' },
  'ROW': { name: 'Rest of World', region: 'Global' },
};

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state } = useLocation();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(state?.product ?? null);
  const [loading, setLoading] = useState(!state?.product);
  
  // Selection states
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [inviteUrl, setInviteUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Accordion state
  const [expandedContinent, setExpandedContinent] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (state?.product) {
        setProduct(state.product);
        initializeSelections(state.product);
        return;
      }
      setLoading(true);
      try {
        const p = await fazerService.getProductById(id!);
        if (p) {
          setProduct(p);
          initializeSelections(p);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, state?.product]);

  const initializeSelections = (p: Product) => {
    if (p.regions && p.regions.length > 0) {
      // Prefer US or GLOBAL if available
      const preferred = p.regions.find(r => r.region === 'US') || p.regions.find(r => r.region === 'GLOBAL') || p.regions[0];
      setSelectedRegion(preferred.region);
      setCurrentPrice(preferred.price);
      
      // Auto-expand the continent of the selected region
      const continent = (COUNTRY_MAP[preferred.region]?.region) || (preferred.region === 'GLOBAL' ? 'Global' : null);
      if (continent) setExpandedContinent(continent);
    } else {
      setSelectedRegion(p.region);
      setCurrentPrice(p.price);
    }
  };

  const handleRegionChange = (regionName: string) => {
    if (!product?.regions) return;
    const reg = product.regions.find(r => r.region === regionName);
    if (reg) {
      setSelectedRegion(regionName);
      setCurrentPrice(reg.price);
    }
  };

  const toggleContinent = (continent: string) => {
    setExpandedContinent(prev => prev === continent ? null : continent);
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    // Steam gift validation
    if (product.id.startsWith('steam_gift_')) {
      if (!inviteUrl || !inviteUrl.includes('s.team/p/')) {
        setError('Please enter a valid Steam Invite URL (e.g. https://s.team/p/XXXX-XXXX)');
        return;
      }
    }

    const finalProduct = {
      ...product,
      price: currentPrice,
      region: selectedRegion,
      // We pass the inviteUrl in the product object, CartContext will handle it
      customFields: inviteUrl ? { invite_url: inviteUrl } : undefined
    };

    addToCart(finalProduct as any);
    setError('');
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-black text-white flex flex-col">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="h-4 w-28 mb-4 animate-pulse rounded-lg bg-zinc-900" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="animate-pulse rounded-2xl bg-zinc-900 h-full" />
            <div className="space-y-4">
              <div className="h-6 w-36 animate-pulse rounded-xl bg-zinc-900" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-900" />
              <div className="h-6 w-40 animate-pulse rounded-xl bg-zinc-900" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex h-[calc(100vh-64px)] flex-col items-center justify-center bg-black text-white">
        <h1 className="mb-4 text-2xl font-bold">Product Not Found</h1>
        <Link to="/"><Button variant="primary">Back to Home</Button></Link>
      </div>
    );
  }

  // Currency symbol
  const sym = product.currency === 'USD' ? '$' : '€';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-black text-white flex flex-col justify-start pt-16">
      <div className="relative mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 py-8">

        <Link to="/" className="mb-5 inline-flex items-center text-xs font-medium text-zinc-500 hover:text-emerald-400">
          <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
          Back to Store
        </Link>

        <div className="rounded-2xl border border-zinc-700 bg-zinc-900 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 items-start">

            {/* Left Column: Image + Region Selector */}
            <div className="flex flex-col space-y-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl bg-zinc-950 border border-white/5 overflow-hidden shadow-2xl"
              >
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-auto min-h-[400px] object-cover block"
                  referrerPolicy="no-referrer"
                />
              </motion.div>

              {/* Region Selector moved here */}
              {product.regions && product.regions.length > 0 && (
                <div className="space-y-4">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Select Your Country / Region
                  </label>
                  
                  <div className="space-y-2">
                    {/* Grouping Logic with Accordion */}
                    {['Global', 'Europe', 'Americas', 'Asia', 'Oceania', 'ME / Africa'].map(continent => {
                      const continentRegions = product.regions!.filter(r => {
                        const mapped = COUNTRY_MAP[r.region];
                        if (mapped) return mapped.region === continent;

                        // Fallback logic:
                        // If it's a known country code but not in our map, we'll try to guess.
                        // For now, if not in map, put it in 'Global' only if we're on the 'Global' iteration.
                        return continent === 'Global';
                      });
                      
                      if (continentRegions.length === 0) return null;
                      const isExpanded = expandedContinent === continent;

                      return (
                        <div key={continent} className="overflow-hidden rounded-xl border border-white/5 bg-zinc-950">
                          <button
                            onClick={() => toggleContinent(continent)}
                            className={`flex w-full items-center justify-between px-4 py-2.5 transition-colors hover:bg-zinc-800 ${isExpanded ? 'bg-zinc-800' : ''}`}
                          >
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                              {continent}
                            </span>
                            <div className="flex items-center gap-2">
                              {isExpanded ? <ChevronDown className="h-3 w-3 text-zinc-500" /> : <ChevronRight className="h-3 w-3 text-zinc-500" />}
                            </div>
                          </button>
                          
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="border-t border-white/5 p-2 bg-black/20"
                              >
                                <div className="grid grid-cols-2 gap-1.5">
                                  {continentRegions.map((reg) => (
                                    <button
                                      key={reg.region}
                                      onClick={() => handleRegionChange(reg.region)}
                                      className={`flex items-center px-3 py-2 rounded-lg border text-left transition-all ${
                                        selectedRegion === reg.region
                                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                                          : 'border-white/5 bg-zinc-900 text-zinc-500 hover:border-white/20'
                                      }`}
                                    >
                                      <span className="text-[9px] font-bold w-5 shrink-0 opacity-50">{reg.region}</span>
                                      <span className="text-[10px] font-medium truncate">
                                        {COUNTRY_MAP[reg.region]?.name || reg.region}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="flex items-center rounded-full bg-zinc-800 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 border border-white/5">
                  <Monitor className="mr-1.5 h-3 w-3" />
                  {product.platform}
                </span>
                <span className="flex items-center rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/20">
                  <Globe className="mr-1.5 h-3 w-3" />
                  {selectedRegion}
                </span>
              </div>

              <h1 className="mb-4 text-3xl font-black tracking-tight lg:text-4xl leading-tight">
                {product.title}
              </h1>

              {/* Region Lock Warning moved to main info column for better visibility */}
              {selectedRegion !== 'GLOBAL' && selectedRegion !== 'Global' && (
                <div className="mb-6 rounded-xl bg-amber-500/5 border border-amber-500/20 p-4 flex gap-3">
                  <Info className="h-5 w-5 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-amber-500 uppercase tracking-tight mb-1">Region Lock Warning</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Your Steam account country <b>must</b> be set to <b>{COUNTRY_MAP[selectedRegion]?.name || selectedRegion}</b> to receive this gift.
                    </p>
                  </div>
                </div>
              )}

              {/* Steam Gift Specific Fields */}
              {product.id.startsWith('steam_gift_') && (
                <div className="mb-6 rounded-xl bg-blue-500/5 border border-blue-500/20 p-4">
                   <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-blue-400">
                    Steam Invite URL Required
                  </label>
                  <input 
                    type="text"
                    value={inviteUrl}
                    onChange={(e) => setInviteUrl(e.target.value)}
                    placeholder="https://s.team/p/xxxx-xxxx"
                    className="w-full rounded-lg bg-zinc-950 border border-white/10 px-4 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                  <p className="mt-2 text-[10px] text-zinc-500">
                    Provide your permanent invite link for delivery.
                  </p>
                </div>
              )}

              <div className="mb-6 rounded-xl bg-zinc-950 border border-white/5 px-5 py-4">
                <div className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Price for {selectedRegion}</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">
                    {sym}{currentPrice.toFixed(2)}
                  </span>
                  <span className="text-xs text-zinc-500 ml-1">Instant Digital Delivery</span>
                </div>
              </div>

              {error && (
                <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-500">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Button size="lg" className="w-full py-4 text-lg" onClick={handleAddToCart}>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/5 pt-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-zinc-500">Delivery</p>
                    <p className="text-xs font-medium text-white">Instant</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-zinc-500">Security</p>
                    <p className="text-xs font-medium text-white">100% Safe</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
