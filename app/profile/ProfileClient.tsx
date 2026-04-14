'use client';

import React, { useState } from 'react';
import { User, MapPin, Package, Settings, LogOut, Loader2, Star, Trash2 } from 'lucide-react';
import { deleteShippingAddressAction, setDefaultShippingAddressAction, type ShippingAddress } from '../actions/user';
import { signOut } from 'next-auth/react';

type UserSession = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

export default function ProfileClient({ 
  user, 
  initialAddresses,
  initialOrders = []
}: { 
  user: UserSession; 
  initialAddresses: ShippingAddress[];
  initialOrders?: any[];
}) {
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'orders'>('profile');
  const [addresses, setAddresses] = useState(initialAddresses);
  const [orders] = useState(initialOrders);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    setLoadingId(id);
    try {
      await deleteShippingAddressAction(id);
      setAddresses(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Failed to delete address', error);
      alert('Failed to delete address.');
    } finally {
      setLoadingId(null);
    }
  };

  const handleMakeDefault = async (id: string) => {
    setLoadingId(id);
    try {
      await setDefaultShippingAddressAction(id);
      setAddresses(prev => prev.map(a => ({
        ...a,
        is_default: a.id === id
      })));
    } catch (error) {
      console.error('Failed to set default address', error);
      alert('Failed to set default address.');
    } finally {
      setLoadingId(null);
    }
  };

  // Sort logic similar to checkout
  const mostUsedAddressId = React.useMemo(() => {
    if (addresses.length === 0) return null;
    const maxUsage = Math.max(...addresses.map(a => a.usage_count || 0));
    if (maxUsage > 0) {
      return addresses.find(a => a.usage_count === maxUsage && !a.is_default)?.id;
    }
    return null;
  }, [addresses]);

  const sortedAddresses = [...addresses].sort((a, b) => {
    if (a.is_default) return -1;
    if (b.is_default) return 1;
    return (b.usage_count || 0) - (a.usage_count || 0);
  });

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
          My Account
        </h1>
        <p className="text-gray-500 mt-2">Manage your profile, addresses, and orders.</p>
      </div>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">
        
        {/* ── Sidebar ──────────────────────────────────────────────────────── */}
        <div className="lg:col-span-3 xl:col-span-3 space-y-4 mb-8 lg:mb-0">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 text-center border-b border-gray-100">
              <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold uppercase overflow-hidden">
                {user?.image ? (
                  <img src={user.image} alt={user.name || 'User'} className="w-full h-full object-cover" />
                ) : (
                  user?.name?.[0] || user?.email?.[0] || 'U'
                )}
              </div>
              <h2 className="font-extrabold text-blue-950 text-lg truncate px-2">{user?.name || 'Customer'}</h2>
              <p className="text-xs text-gray-500 truncate px-2">{user?.email}</p>
            </div>
            <div className="p-2">
              <button 
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'profile' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <User size={18} /> Personal Info
              </button>
              <button 
                onClick={() => setActiveTab('addresses')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'addresses' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <MapPin size={18} /> Shipping Addresses
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <Package size={18} /> Order History
              </button>
              <div className="my-2 border-t border-gray-100"></div>
              <button 
                onClick={() => signOut({ callbackUrl: '/' })}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
              >
                <LogOut size={18} /> Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* ── Main Content ─────────────────────────────────────────────────── */}
        <div className="lg:col-span-9 xl:col-span-9">
          
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                Personal Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                  <div className="bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl p-3.5 font-medium">
                    {user?.name || 'Not provided'}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
                  <div className="bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl p-3.5 font-medium">
                    {user?.email || 'Not provided'}
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-400 mt-6 flex items-center gap-2">
                <Settings size={16} /> To update your login details, please contact support.
              </p>
            </div>
          )}

          {/* Addresses Tab */}
          {activeTab === 'addresses' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-extrabold text-blue-950 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                  Saved Addresses
                </h2>
              </div>
              
              {sortedAddresses.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                  <MapPin size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-bold text-blue-950 mb-2">No saved addresses</h3>
                  <p className="text-sm text-gray-500 max-w-sm mx-auto">
                    You can save a new address during checkout. It will automatically appear here for future orders.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sortedAddresses.map((addr) => (
                    <div 
                      key={addr.id} 
                      className={`relative flex flex-col p-5 rounded-2xl border transition-all ${addr.is_default ? 'border-blue-500 bg-blue-50/20 shadow-sm' : 'border-gray-200'}`}
                    >
                      <div className="flex-1">
                        <p className="font-bold text-blue-950 flex flex-wrap items-center gap-2 mb-2">
                          {addr.first_name} {addr.last_name}
                          {addr.is_default && <span className="text-[10px] uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">Default</span>}
                          {mostUsedAddressId === addr.id && <span className="text-[10px] uppercase tracking-wider bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><Star size={10} fill="currentColor"/> Frequent</span>}
                        </p>
                        {addr.company && <p className="text-sm text-gray-600 mb-1">{addr.company}</p>}
                        <p className="text-sm text-gray-500 leading-relaxed">
                          {addr.address_line1}
                          {addr.address_line2 && <><br/>{addr.address_line2}</>}
                          <br/>{addr.city}, {addr.country}
                        </p>
                        <p className="text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100/60">
                          {addr.email} <br/> {addr.phone}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 mt-5 pt-4 border-t border-gray-100">
                        {!addr.is_default && (
                          <button 
                            onClick={() => handleMakeDefault(addr.id)}
                            disabled={loadingId === addr.id}
                            className="flex-1 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 border border-gray-200 hover:border-blue-200 text-xs font-bold py-2 px-3 rounded-xl transition-all disabled:opacity-50 flex justify-center items-center h-9"
                          >
                            {loadingId === addr.id ? <Loader2 size={14} className="animate-spin" /> : 'Make Default'}
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(addr.id)}
                          disabled={loadingId === addr.id}
                          className="text-red-500 bg-red-50 hover:bg-red-100 p-2 rounded-xl transition-all disabled:opacity-50 w-9 h-9 flex items-center justify-center border border-transparent hover:border-red-200"
                          title="Delete address"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                Order History
              </h2>
              
              {orders.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                  <Package size={48} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-bold text-blue-950 mb-2">No orders yet</h3>
                  <p className="text-sm text-gray-500 max-w-sm mx-auto">
                    When you place an order, its details and status will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order.id} className="border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                      <div className="bg-gray-50/80 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Reference</p>
                          <p className="font-extrabold text-blue-950 text-sm tracking-tight">{order.reference_id}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Date</p>
                          <p className="font-bold text-gray-700 text-sm">
                            {new Date(order.created_at).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total</p>
                          <p className="font-extrabold text-blue-600 text-sm">AED {order.total?.toFixed(2)}</p>
                        </div>
                        <div>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                            order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                      
                      <div className="p-6">
                        <div className="space-y-4">
                          {order.order_items?.map((item: any) => (
                            <div key={item.id} className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 font-bold text-xs">
                                  {item.quantity}x
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-blue-950 line-clamp-1">{item.product_name}</p>
                                  <p className="text-xs text-gray-400">AED {item.price?.toFixed(2)} each</p>
                                </div>
                              </div>
                              <p className="text-sm font-bold text-gray-700 whitespace-nowrap">
                                AED {(item.price * item.quantity).toFixed(2)}
                              </p>
                            </div>
                          ))}
                        </div>
                        
                        {(order.shipping_address || order.shipping_snapshot) && (
                          <div className="mt-6 pt-6 border-t border-gray-100">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <MapPin size={12} /> Delivery Address
                            </p>
                            <p className="text-xs text-gray-500 leading-relaxed">
                              {order.shipping_snapshot ? (
                                <>
                                  {order.shipping_snapshot.first_name} {order.shipping_snapshot.last_name}<br/>
                                  {order.shipping_snapshot.address_line1}, {order.shipping_snapshot.city}
                                </>
                              ) : (
                                "Loading address details..."
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
