'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, CreditCard } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { toAED } from '../constants';
import { getShippingAddressesAction, addShippingAddressAction, incrementAddressUsageAction, type ShippingAddress } from '../actions/user';
import { placeOrderAction } from '../actions/order';

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isLoggedIn = status === 'authenticated';
  const { items, clearCart } = useCart();
  const { getProductById } = useProducts();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderReference, setOrderReference] = useState<string | null>(null);

  // Address management
  const [savedAddresses, setSavedAddresses] = useState<ShippingAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [saveForNextTime, setSaveForNextTime] = useState(false);
  const [makeDefault, setMakeDefault] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    address1: '',
    address2: '',
    city: 'Dubai',
    country: 'United Arab Emirates'
  });

  // Redirect unauthenticated users to login
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/checkout');
    }
  }, [status, router]);

  const mostUsedAddressId = React.useMemo(() => {
    if (savedAddresses.length === 0) return null;
    const maxUsage = Math.max(...savedAddresses.map(a => a.usage_count || 0));
    if (maxUsage > 0) {
      return savedAddresses.find(a => a.usage_count === maxUsage && !a.is_default)?.id;
    }
    return null;
  }, [savedAddresses]);

  const handleSelectAddress = React.useCallback((id: string, addressesToSearch = savedAddresses) => {
    setSelectedAddressId(id);
    if (id === 'new') {
      setFormData({
        firstName: '', lastName: '', email: '', phone: '', company: '',
        address1: '', address2: '', city: 'Dubai', country: 'United Arab Emirates'
      });
      return;
    }
    
    const addr = addressesToSearch.find(a => a.id === id);
    if (addr) {
      setFormData({
        firstName: addr.first_name,
        lastName: addr.last_name,
        email: addr.email,
        phone: addr.phone,
        company: addr.company || '',
        address1: addr.address_line1,
        address2: addr.address_line2 || '',
        city: addr.city,
        country: addr.country || 'United Arab Emirates'
      });
    }
  }, [savedAddresses]);

  useEffect(() => {
    async function loadAddresses() {
      const addresses = await getShippingAddressesAction();
      if (addresses.length > 0) {
        setSavedAddresses(addresses);
        handleSelectAddress(addresses[0].id, addresses);
      }
    }
    loadAddresses();
  }, [handleSelectAddress]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // If user starts editing fields while a saved address is selected, switch to 'new'
    if (selectedAddressId !== 'new') {
      setSelectedAddressId('new');
    }
  };

  const enriched = items.map((item) => ({
    ...item,
    product: getProductById(item.productId),
  })).filter(item => item.product);

  const subtotalAED = enriched.reduce((sum, { quantity, product }) => {
    if (!product) return sum;
    return sum + parseFloat(toAED(product.price)) * quantity;
  }, 0);

  const shippingAED = subtotalAED > 367 ? 0 : 25;
  const totalAED = subtotalAED + shippingAED;

  // Wait for session to resolve before rendering
  if (status === 'loading') return null;

  // Redirect to cart if empty
  if (enriched.length === 0 && !isSuccess) {
    if (typeof window !== 'undefined') {
      router.push('/cart');
    }
    return null;
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      let finalAddressId = selectedAddressId;

      if (selectedAddressId === 'new' && saveForNextTime) {
        const newAddr = await addShippingAddressAction({
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          address_line1: formData.address1,
          address_line2: formData.address2,
          city: formData.city,
          country: formData.country,
          is_default: savedAddresses.length === 0 || makeDefault // Make default if it's their first address or explicitly checked
        });
        finalAddressId = newAddr.id;
      } else if (selectedAddressId !== 'new') {
        // Increment usage count for the selected saved address
        await incrementAddressUsageAction(selectedAddressId);
      }
      
      const orderResult = await placeOrderAction({
        addressId: finalAddressId,
        paymentMethod: 'COD',
        shippingSnapshot: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          address1: formData.address1,
          address2: formData.address2,
          city: formData.city,
          country: formData.country,
        },
        guestItems: isLoggedIn ? undefined : items.map(i => ({ productId: i.productId, quantity: i.quantity })),
        guestEmail: isLoggedIn ? undefined : formData.email,
      });
      
      setOrderReference(orderResult.referenceId);
      setIsProcessing(false);
      setIsSuccess(true);
      clearCart();

    } catch (err: any) {
      console.error('Failed to save address or place order:', err);
      alert(err.message || 'There was an error placing your order. Please try again.');
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex flex-col items-center justify-center">
        <div className="bg-white p-10 sm:p-16 rounded-3xl shadow-xl text-center max-w-xl mx-4 border border-gray-100">
           <div className="w-24 h-24 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} strokeWidth={2.5} />
           </div>
           <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 tracking-tight mb-4" style={{ fontFamily: 'var(--font-sora)' }}>
             Order Confirmed!
           </h1>
           <p className="text-gray-500 mb-8 leading-relaxed">
             Thank you for shopping with Halley Medical Supplies. We have received your order and will begin processing it right away. An email confirmation has been sent to you.
           </p>
           <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left border border-gray-200 border-dashed">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Order Reference</p>
              <p className="text-lg font-extrabold text-blue-950">{orderReference || 'Processing...'}</p>
           </div>
           <Link 
             href="/" 
             className="w-full inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-xl transition-all shadow-[0_10px_20px_rgba(37,99,235,0.2)] hover:-translate-y-1"
           >
             Return to Homepage
           </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
           <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-950 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
             Checkout
           </h1>
           <div className="flex items-center gap-2 text-sm font-bold text-green-600 bg-green-50 px-4 py-2 rounded-full">
             <Lock size={16} />
             Secure 256-bit Encryption
           </div>
        </div>

        <form onSubmit={handlePlaceOrder} className="lg:grid lg:grid-cols-12 lg:gap-12 items-start">
          
          {/* ── Left Column: Forms ─────────────────────────────────────────── */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8 mb-8 lg:mb-0">
            
            {/* Address Selection */}
            {isLoggedIn && savedAddresses.length > 0 && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8">
                <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                  Saved Addresses
                </h2>
                <div className="space-y-4">
                  {savedAddresses.map((addr) => (
                    <label 
                      key={addr.id} 
                      className={`block border rounded-2xl p-4 cursor-pointer transition-all ${selectedAddressId === addr.id ? 'border-blue-500 bg-blue-50/30 ring-1 ring-blue-500' : 'border-gray-200 hover:border-blue-300'}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="pt-1">
                          <input 
                            type="radio" 
                            name="savedAddress" 
                            value={addr.id}
                            checked={selectedAddressId === addr.id}
                            onChange={() => handleSelectAddress(addr.id)}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500" 
                          />
                        </div>
                        <div>
                          <p className="font-bold text-blue-950 text-sm">
                            {addr.first_name} {addr.last_name} {addr.company ? `(${addr.company})` : ''}
                            {addr.is_default && <span className="ml-2 text-[10px] uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">Default</span>}
                            {mostUsedAddressId === addr.id && <span className="ml-2 text-[10px] uppercase tracking-wider bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Frequently Used</span>}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}<br/>
                            {addr.city}, {addr.country}
                          </p>
                          <p className="text-xs text-gray-400 mt-2">{addr.email} • {addr.phone}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                  
                  <label 
                    className={`block border rounded-2xl p-4 cursor-pointer transition-all ${selectedAddressId === 'new' ? 'border-blue-500 bg-blue-50/30 ring-1 ring-blue-500' : 'border-gray-200 hover:border-blue-300'}`}
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="radio" 
                        name="savedAddress" 
                        value="new"
                        checked={selectedAddressId === 'new'}
                        onChange={() => handleSelectAddress('new')}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500" 
                      />
                      <span className="font-bold text-blue-950 text-sm">Enter a new shipping address</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Contact Info */}
            <div className={`bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 ${selectedAddressId !== 'new' && savedAddresses.length > 0 ? 'opacity-60 grayscale-[20%]' : ''}`}>
              <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                1. Contact Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">First Name</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="John" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Last Name</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="Doe" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="john.doe@example.com" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Phone Number</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="+971 50 123 4567" />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className={`bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 ${selectedAddressId !== 'new' && savedAddresses.length > 0 ? 'opacity-60 grayscale-[20%]' : ''}`}>
              <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                2. Delivery Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Facility / Company Name (Optional)</label>
                  <input type="text" name="company" value={formData.company} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="Medical Clinic LLC" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Street Address</label>
                  <input type="text" name="address1" value={formData.address1} onChange={handleChange} required className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="Sheikh Zayed Road, Building 12" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Apartment, suite, etc. (Optional)</label>
                  <input type="text" name="address2" value={formData.address2} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white" placeholder="Apt 4B" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">City</label>
                  <select name="city" value={formData.city} onChange={handleChange} required className="w-full bg-gray-50 border border-gray-200 text-blue-950 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-3.5 outline-none transition-all focus:bg-white">
                     <option value="Dubai">Dubai</option>
                     <option value="Abu Dhabi">Abu Dhabi</option>
                     <option value="Sharjah">Sharjah</option>
                     <option value="Ajman">Ajman</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Country</label>
                  <input type="text" name="country" disabled value="United Arab Emirates" className="w-full bg-gray-100 border border-gray-200 text-gray-500 text-sm rounded-xl block p-3.5 outline-none cursor-not-allowed" />
                </div>
              </div>
              
              {isLoggedIn && selectedAddressId === 'new' && (
                <div className="mt-6 border-t pt-4 space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={saveForNextTime} 
                      onChange={(e) => setSaveForNextTime(e.target.checked)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" 
                    />
                    <span className="text-sm font-bold text-blue-950">Save this address to my profile for next time</span>
                  </label>
                  {saveForNextTime && (
                    <label className="flex items-center gap-3 cursor-pointer ml-7">
                      <input 
                        type="checkbox" 
                        checked={makeDefault} 
                        onChange={(e) => setMakeDefault(e.target.checked)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" 
                      />
                      <span className="text-sm font-medium text-gray-600">Make this my default address</span>
                    </label>
                  )}
                </div>
              )}
            </div>

            {/* Payment */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-blue-950 mb-6 tracking-tight flex items-center gap-2" style={{ fontFamily: 'var(--font-sora)' }}>
                3. Payment Method
                <ShieldCheck size={20} className="text-green-500" />
              </h2>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <CreditCard size={22} className="text-amber-600" />
                </div>
                <div>
                  <p className="font-extrabold text-blue-950 text-sm mb-1">Cash on Delivery</p>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    Pay in cash when your order arrives at your door. Our delivery agent will collect payment upon delivery.
                  </p>
                  <span className="inline-block mt-3 text-[10px] font-bold uppercase tracking-widest bg-amber-100 text-amber-700 px-3 py-1 rounded-full">
                    Pay on Delivery
                  </span>
                </div>
              </div>

              <p className="mt-4 text-xs text-gray-400 flex items-center gap-1.5">
                <Lock size={11} />
                Online card payment coming soon.
              </p>
            </div>

          </div>

          {/* ── Right Column: Order Summary ─────────────────────────────────── */}
          <div className="lg:col-span-5 xl:col-span-4 sticky top-28">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 sm:p-8 bg-gray-50/50 border-b border-gray-100">
                 <h2 className="text-xl font-extrabold text-blue-950 tracking-tight" style={{ fontFamily: 'var(--font-sora)' }}>
                   Order Summary
                 </h2>
              </div>
              
              <div className="p-6 sm:p-8 max-h-[40vh] overflow-y-auto">
                <ul className="divide-y divide-gray-100 space-y-4">
                  {enriched.map(({ productId, quantity, product }) => {
                    if (!product) return null;
                    const price = parseFloat(toAED(product.price));
                    return (
                      <li key={productId} className="pt-4 first:pt-0 flex gap-4 items-start">
                        <div className="w-16 h-16 bg-gray-50 rounded-xl border border-gray-100 p-1 flex-shrink-0 relative">
                           <Image src={product.image} alt={product.name} width={64} height={64} className="w-full h-full object-contain mix-blend-multiply" unoptimized />
                           <span className="absolute -top-2 -right-2 bg-blue-500 text-white w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center border border-white">
                             {quantity}
                           </span>
                        </div>
                        <div className="flex-1">
                           <p className="text-sm font-bold text-blue-950 line-clamp-2 leading-tight mb-1">{product.name}</p>
                           <p className="text-sm font-extrabold text-blue-600" style={{ fontFamily: 'var(--font-sora)' }}>
                              AED {(price * quantity).toFixed(2)}
                           </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="p-6 sm:p-8 border-t border-gray-100 bg-gray-50">
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex justify-between items-center text-gray-600 font-medium">
                    <span>Subtotal</span>
                    <span className="font-bold text-blue-950">AED {subtotalAED.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-600 font-medium">
                    <span>Shipping</span>
                    <span className="font-bold text-blue-950">
                      {shippingAED === 0 ? <span className="text-green-500 uppercase tracking-wider text-xs">Free</span> : `AED ${shippingAED.toFixed(2)}`}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-200 border-dashed pt-6 mb-6">
                  <div className="flex justify-between items-end">
                    <span className="text-base font-bold text-blue-950 uppercase tracking-widest">Total</span>
                    <span className="text-3xl font-extrabold text-blue-600" style={{ fontFamily: 'var(--font-sora)' }}>
                      AED {totalAED.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isProcessing}
                  className={`w-full group flex items-center justify-center gap-2 text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 shadow-[0_10px_20px_rgba(12,25,41,0.15)] hover:shadow-[0_15px_30px_rgba(12,25,41,0.25)] ${isProcessing ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-950 hover:bg-blue-800 hover:-translate-y-1'}`}
                >
                  {isProcessing ? (
                     <span className="flex items-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                     </span>
                  ) : (
                    <>
                      Confirm Payment
                      <Lock size={16} />
                    </>
                  )}
                </button>
                <p className="text-[10px] text-gray-400 text-center mt-4">Your payment data is encrypted and secure.</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
