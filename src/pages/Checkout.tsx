import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, CreditCard, Lock, ArrowRight, Zap, Info, LogIn } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { fazerService } from '../services/fazerService';

export const Checkout: React.FC = () => {
  const { cart, totalPrice, totalItems, clearCart } = useCart();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [successKeys, setSuccessKeys] = useState<{title: string, key: string, type: 'key' | 'gift'}[] | null>(null);

  // Dynamic Service Fee Logic
  const serviceFee = totalPrice > 50 ? 2.99 : 1.49;
  const finalTotal = totalPrice + serviceFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      login();
      return;
    }

    setIsProcessing(true);
    
    try {
      // Step 1: Place FazerCards orders for every item in the cart
      const orderResults = await Promise.all(
        cart.map(async (item) => {
          if (item.productType === 'topup' && item.category === 'Steam') {
            // Steam Gift Order
            const inviteUrl = item.customFields?.invite_url;
            if (!inviteUrl) throw new Error(`Missing Steam Invite URL for ${item.title}`);
            
            // We need package_id and region for the order
            // Since we stored full region info in item.regions, we find the matching one
            const regionInfo = item.regions?.find(r => r.region === item.region);
            const packageId = regionInfo?.packageId || item.productId; // Fallback to productId if needed

            return fazerService.placeSteamGiftOrder({
              appid: parseInt(item.gameId || '0'),
              package_id: parseInt(String(packageId)),
              region: item.region,
              invite_url: inviteUrl
            });
          } else if (item.productType === 'gift_card') {
            return fazerService.placeGiftCardOrder(item.productId, item.quantity);
          } else {
            // game_key
            return fazerService.placeGameKeyOrder(item.productId, item.quantity);
          }
        })
      );

      const fazerOrderIds = orderResults.map((r) => r.id);

      // Step 2: Persist the order in Firestore...
      // (Rest of persistence logic remains same)
      const orderData = {
        userId: user.uid,
        fazerOrderIds,
        items: cart.map((item, idx) => ({
          productId: item.id,
          fazerProductId: item.productId,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          productType: item.productType,
          fazerOrderId: fazerOrderIds[idx],
          customFields: item.customFields || {}
        })),
        subtotal: totalPrice,
        serviceFee,
        finalTotal,
        status: 'pending',
        createdAt: serverTimestamp(),
        orderId: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      };

      await addDoc(collection(db, 'orders'), orderData);

      // Mock Stripe processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Step 3: Collect codes or status messages
      const keysForUI: {title: string, key: string, type: 'key' | 'gift'}[] = [];

      for (let i = 0; i < orderResults.length; i++) {
        const result = orderResults[i];
        const item = cart[i];
        const title = item.title;

        if (item.productType === 'topup' && item.category === 'Steam') {
          // It's a gift
          keysForUI.push({ 
            title, 
            key: `Gift sent to Steam account! Please check your friend requests.`,
            type: 'gift'
          });
        } else {
          // It's a key or gift card
          if (result.status === 'completed' && result.payload?.codes?.length) {
            for (const code of result.payload.codes) {
              keysForUI.push({ title, key: code, type: 'key' });
            }
          } else {
            // Handle processing/async status...
             keysForUI.push({ title, key: 'Processing — check Profile for updates', type: 'key' });
          }
        }
      }

      setSuccessKeys(keysForUI);
      clearCart();
    } catch (error) {
      console.error('Checkout failed:', error);
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="mb-12 text-4xl font-black tracking-tight">Checkout</h1>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {/* Left Side: Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            {!user ? (
              <div className="rounded-3xl bg-zinc-900 p-8 border border-white/5 text-center">
                <h2 className="mb-4 text-xl font-bold">Please Login to Continue</h2>
                <p className="mb-8 text-zinc-500">You need to be logged in to place an order and receive your digital keys.</p>
                <Button variant="primary" size="lg" onClick={login} className="w-full">
                  <LogIn className="mr-2 h-5 w-5" />
                  Login with Google
                </Button>
              </div>
            ) : (
              <div className="rounded-3xl bg-zinc-900 p-8 border border-white/5">
                <h2 className="mb-6 flex items-center text-xl font-bold">
                  <div className="mr-4 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-black">1</div>
                  Contact Information
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-zinc-500">Email Address</label>
                    <div className="h-12 w-full rounded-xl bg-zinc-950 px-4 flex items-center text-zinc-400 border border-white/5">
                      {user.email}
                    </div>
                    <p className="mt-2 text-[10px] text-zinc-500">
                      Your digital keys will be sent to this verified email address instantly after payment.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {successKeys && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl bg-emerald-500/10 p-8 border border-emerald-500/50">
                <h2 className="mb-6 flex items-center text-xl font-bold text-emerald-400">
                  <ShieldCheck className="mr-4 h-8 w-8" />
                  Order Successful!
                </h2>
                <div className="space-y-4">
                  {successKeys.map((item, idx) => (
                    <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-white/10">
                      <div className="text-zinc-500 text-xs mb-1">{item.title}</div>
                      {item.type === 'key' ? (
                        <div className="text-white font-mono flex justify-between items-center">
                          <span className="select-all">{item.key}</span>
                          <Button size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(item.key)}>Copy</Button>
                        </div>
                      ) : (
                        <div className="flex items-center text-emerald-400 text-sm font-medium">
                          <Zap className="mr-2 h-4 w-4" />
                          {item.key}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex gap-4">
                  <Button onClick={() => navigate('/')} className="w-full">Continue Shopping</Button>
                  <Button variant="secondary" onClick={() => navigate('/profile')} className="w-full">View Order History</Button>
                </div>
              </motion.div>
            )}

            {!successKeys && (
              <div className={`rounded-3xl bg-zinc-900 p-8 border border-white/5 ${!user ? 'opacity-50 pointer-events-none' : ''}`}>
              <h2 className="mb-6 flex items-center text-xl font-bold">
                <div className="mr-4 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-black">2</div>
                Payment Method
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl bg-zinc-950 p-4 border border-emerald-500/50">
                  <div className="flex items-center space-x-3">
                    <CreditCard className="h-5 w-5 text-emerald-500" />
                    <span className="text-sm font-bold">Credit / Debit Card</span>
                  </div>
                  <div className="h-4 w-4 rounded-full border-4 border-emerald-500" />
                </div>
                <div className="flex items-center justify-between rounded-xl bg-zinc-950 p-4 border border-white/5 opacity-50 cursor-not-allowed">
                  <div className="flex items-center space-x-3">
                    <Zap className="h-5 w-5 text-zinc-500" />
                    <span className="text-sm font-bold">Crypto (Coming Soon)</span>
                  </div>
                </div>
              </div>
            </div>
            )}

            <div className="flex items-center space-x-4 rounded-2xl bg-emerald-500/5 p-4 border border-emerald-500/20">
              <ShieldCheck className="h-6 w-6 text-emerald-500" />
              <p className="text-xs text-zinc-400">
                Your payment is protected by 256-bit SSL encryption and 3D Secure (3DS) technology.
              </p>
            </div>
          </motion.div>

          {/* Right Side: Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="sticky top-24 rounded-3xl bg-zinc-900 p-8 border border-white/5">
              <h2 className="mb-6 text-xl font-bold">Order Review</h2>
              
              <div className="mb-8 space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">{item.title} x{item.quantity}</span>
                    <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4 mb-8 border-t border-white/5 pt-6">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span className="flex items-center">
                    Instant Delivery Fee
                    <Info className="ml-2 h-3 w-3 text-zinc-600" />
                  </span>
                  <span>${serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-white pt-2">
                  <span>Total</span>
                  <span className="text-emerald-500">${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {!successKeys && (
                <Button
                  size="lg"
                  className="w-full py-4 text-lg"
                  isLoading={isProcessing}
                  onClick={handleCheckout}
                >
                  Pay Now
                  <Lock className="ml-2 h-5 w-5" />
                </Button>
              )}

              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/5 pt-8">
                <div className="text-center">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-600">Region</div>
                  <div className="text-xs font-bold text-zinc-400">Global / US</div>
                </div>
                <div className="text-center">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-600">Delivery</div>
                  <div className="text-xs font-bold text-emerald-500">Instant</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
