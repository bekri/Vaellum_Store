import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { User, Package, Clock, ShieldCheck, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';

interface Order {
  id: string;
  orderId: string;
  totalAmount: number;
  status: string;
  createdAt: any;
  items: any[];
  deliveryCodes?: string[];
}

export const Profile: React.FC = () => {
  const { user, userProfile, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const ordersData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Order[];
        setOrders(ordersData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black text-white px-4">
        <h1 className="mb-4 text-2xl font-bold">Please login to view your profile</h1>
        <Link to="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Sidebar: Profile Info */}
          <div className="lg:col-span-1">
            <div className="rounded-3xl bg-zinc-900 p-8 border border-white/5">
              <div className="mb-8 flex flex-col items-center text-center">
                <div className="mb-4 h-24 w-24 rounded-full bg-emerald-500 flex items-center justify-center text-black text-4xl font-black">
                  {user.displayName?.charAt(0)}
                </div>
                <h2 className="text-2xl font-bold">{user.displayName}</h2>
                <p className="text-sm text-zinc-500">{user.email}</p>
                <div className="mt-4 inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-400 border border-emerald-500/20">
                  {userProfile?.role || 'User'}
                </div>
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={logout}>
                  <LogOut className="mr-3 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content: Orders */}
          <div className="lg:col-span-2">
            <h2 className="mb-8 text-3xl font-black tracking-tight">Order History</h2>

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-32 w-full animate-pulse rounded-2xl bg-zinc-900/50 border border-white/5" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl bg-zinc-900/30 p-12 border border-white/5 text-center">
                <Package className="mx-auto mb-4 h-12 w-12 text-zinc-700" />
                <p className="text-zinc-500">You haven't placed any orders yet.</p>
                <Link to="/" className="mt-4 inline-block text-emerald-500 hover:underline">Start shopping</Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="overflow-hidden rounded-2xl bg-zinc-900/50 border border-white/5"
                  >
                    <div className="flex items-center justify-between bg-zinc-900 px-6 py-4 border-b border-white/5">
                      <div className="flex items-center space-x-4">
                        <div className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                          Order <span className="text-white">{order.orderId}</span>
                        </div>
                        <div className="flex items-center text-[10px] text-zinc-600">
                          <Clock className="mr-1 h-3 w-3" />
                          {order.createdAt?.toDate().toLocaleDateString()}
                        </div>
                      </div>
                      <div className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest border ${
                        order.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {order.status}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="mb-6 space-y-3">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-zinc-400">{item.title} x{item.quantity}</span>
                            <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-4">
                        <div className="text-lg font-bold">Total: ${order.totalAmount.toFixed(2)}</div>
                        {order.status === 'completed' && order.deliveryCodes && (
                          <Button variant="primary" size="sm">
                            View Keys
                            <ExternalLink className="ml-2 h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
