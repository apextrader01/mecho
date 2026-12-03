'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, hasAuthToken, promptLogin } from '../lib/api';
import { DeviceSensorService } from '../lib/deviceSensors';
import {
  UtensilsCrossed,
  X,
  Search,
  Star,
  Clock,
  MapPin,
  ChevronRight,
  Plus,
  Minus,
  ShoppingBag,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Phone
} from 'lucide-react';

interface FoodDeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced?: (order: any) => void;
}

export default function FoodDeliveryModal({ isOpen, onClose, onOrderPlaced }: FoodDeliveryModalProps) {
  const { user, userCoords, lang } = useAuth();

  // State
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string>('ALL');
  const [vegOnly, setVegOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);

  // Active View: 'restaurants' | 'menu' | 'cart'
  const [view, setView] = useState<'restaurants' | 'menu' | 'cart'>('restaurants');
  const [selectedRestaurant, setSelectedRestaurant] = useState<any | null>(null);

  // Cart: { [productId]: { product: any, qty: number, restaurantId: string } }
  const [cart, setCart] = useState<Record<string, { product: any; qty: number; restaurantId: string }>>({});
  const [cookingNotes, setCookingNotes] = useState('');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'COD'>('UPI');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadRestaurants();
    }
  }, [isOpen, userCoords]);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      const lat = userCoords?.lat || 12.9716;
      const lng = userCoords?.lng || 77.5946;
      const cityParam = userCoords?.city ? `&city=${encodeURIComponent(userCoords.city)}` : '';
      const res = await apiRequest(`/commerce/restaurants?lat=${lat}&lng=${lng}${cityParam}`);
      if (res.success && res.restaurants) {
        setRestaurants(res.restaurants);
      }
    } catch (err) {
      console.error('Failed to load restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Cart Calculations
  const cartItems = Object.values(cart);
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const itemsSubtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
  const packagingFee = cartItemCount > 0 ? 15 : 0;
  const deliveryFee = itemsSubtotal > 400 ? 0 : 35;
  const totalPayable = itemsSubtotal + packagingFee + deliveryFee;

  const handleAddToCart = (product: any, restaurant: any) => {
    const maxLimit = product.maxOrderQty && product.maxOrderQty > 0 ? Number(product.maxOrderQty) : null;
    // If cart already has items from another restaurant, confirm switch
    const existingRestId = cartItems[0]?.restaurantId;
    if (existingRestId && existingRestId !== restaurant.id) {
      if (!confirm('Your cart contains items from another restaurant. Do you want to clear your cart and order from here?')) {
        return;
      }
      setCart({ [product.id]: { product, qty: 1, restaurantId: restaurant.id } });
      return;
    }

    const currentQty = cart[product.id]?.qty || 0;
    if (maxLimit !== null && currentQty + 1 > maxLimit) {
      alert(`Maximum allowed quantity for "${product.name}" is ${maxLimit} per order.`);
      return;
    }

    setCart(prev => ({
      ...prev,
      [product.id]: {
        product,
        qty: (prev[product.id]?.qty || 0) + 1,
        restaurantId: restaurant.id
      }
    }));
    DeviceSensorService.playChime('success');
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => {
      const updated = { ...prev };
      if (!updated[productId]) return prev;
      if (updated[productId].qty > 1) {
        updated[productId].qty -= 1;
      } else {
        delete updated[productId];
      }
      return updated;
    });
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    if (!hasAuthToken()) {
      promptLogin('Please sign in with your mobile number to place your food order.');
      return;
    }
    try {
      setSubmittingOrder(true);
      const restaurantId = cartItems[0].restaurantId;
      const formattedItems = cartItems.map(it => ({
        productId: it.product.id,
        name: it.product.name,
        price: it.product.price,
        qty: it.qty,
        total: it.product.price * it.qty,
        isVeg: it.product.isVeg,
        isNonVeg: it.product.isNonVeg,
        isEgg: it.product.isEgg,
        notes: cookingNotes
      }));

      const res = await apiRequest('/commerce/orders', {
        method: 'POST',
        body: JSON.stringify({
          vendorId: restaurantId,
          items: formattedItems,
          deliveryAddress: userCoords?.address || 'Current Location',
          deliveryLat: userCoords?.lat || 12.9716,
          deliveryLng: userCoords?.lng || 77.5946,
          paymentMode
        })
      });

      if (res.success && res.order) {
        DeviceSensorService.playChime('success');
        setOrderSuccess(res.order);
        setCart({});
        if (onOrderPlaced) {
          onOrderPlaced(res.order);
        }
      } else {
        alert(res.error || 'Failed to place food order');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to place food order');
    } finally {
      setSubmittingOrder(false);
    }
  };

  // Filtered restaurants
  const filteredRestaurants = restaurants.filter(r => {
    const matchesSearch = r.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.products.some((p: any) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCuisine = selectedCuisine === 'ALL' ||
      r.description?.toLowerCase().includes(selectedCuisine.toLowerCase()) ||
      r.businessName.toLowerCase().includes(selectedCuisine.toLowerCase());

    const matchesVeg = !vegOnly || r.products.some((p: any) => p.isVeg);
    const matchesBudget = maxPrice === null || r.products.some((p: any) => Number(p.price) <= maxPrice);

    return matchesSearch && matchesCuisine && matchesVeg && matchesBudget;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-2xl w-full h-[92dvh] sm:h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        
        {/* ============================================================== */}
        {/* TOP BAR / NAVIGATION HEADER                                    */}
        {/* ============================================================== */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-2.5">
            {view !== 'restaurants' && !orderSuccess && (
              <button
                onClick={() => setView(view === 'cart' ? 'menu' : 'restaurants')}
                className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shadow-inner shrink-0">
              🍔
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg leading-tight">
                  {view === 'restaurants' ? 'Food & Restaurant Delivery' : (selectedRestaurant?.businessName || 'Food Menu')}
                </h3>
                <span className="text-[10px] font-black uppercase tracking-wider bg-white/30 px-2 py-0.5 rounded-full">
                  Zomato-Speed
                </span>
              </div>
              <p className="text-xs text-orange-100 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Freshly Prepared • Local Kitchens &amp; Live Runner</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ============================================================== */}
        {/* ORDER SUCCESS CELEBRATION VIEW                                */}
        {/* ============================================================== */}
        {orderSuccess ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4 overflow-y-auto">
            <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center text-4xl shadow-xl animate-bounce">
              👨‍🍳
            </div>
            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Order Sent to Kitchen!
              </span>
              <h4 className="font-black text-xl text-slate-900 dark:text-white">
                Food Order #{orderSuccess.orderNumber}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                The restaurant kitchen has received your order and started preparation. A nearby Local Genie 2-Wheeler runner is assigned to pick up and deliver hot to your doorstep!
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-sm text-left text-xs space-y-2">
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                <span>Restaurant:</span>
                <strong className="text-slate-900 dark:text-white">{orderSuccess.vendor?.businessName}</strong>
              </div>
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                <span>Total Amount:</span>
                <strong className="text-emerald-600 font-mono font-black text-sm">₹{orderSuccess.totalAmount}</strong>
              </div>
              <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
                <span>Delivery OTP:</span>
                <span className="font-mono font-black bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-lg border border-amber-300">
                  {orderSuccess.deliveryOtp}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setOrderSuccess(null);
                onClose();
              }}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white font-extrabold text-xs shadow-lg active:scale-95 transition-all"
            >
              Track Order on Live Screen ➔
            </button>
          </div>
        ) : (
          <>
            {/* ============================================================== */}
            {/* VIEW 1: RESTAURANT DISCOVERY FEED                             */}
            {/* ============================================================== */}
            {view === 'restaurants' && (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Search & Cuisine Filter Bar */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Biryani, Masala Dosa, Burgers, Thali or Kitchens..."
                      className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {[
                      { id: 'ALL', label: 'All Cuisines' },
                      { id: 'Biryani', label: '🍗 Biryani & Tandoor' },
                      { id: 'South Indian', label: '🥞 South Indian' },
                      { id: 'Thali', label: '🍱 North Indian Thali' },
                      { id: 'Burger', label: '🍔 Burgers & Fast Food' }
                    ].map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCuisine(c.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                          selectedCuisine === c.id
                            ? 'bg-orange-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}

                    {/* Veg Only Toggle */}
                    <button
                      onClick={() => setVegOnly(!vegOnly)}
                      className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                        vegOnly
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                      <span>Pure Veg</span>
                    </button>
                  </div>

                  {/* Budget Filter Bar */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden text-[11px]">
                    {[
                      { label: 'All Prices', limit: null },
                      { label: 'Under ₹100', limit: 100 },
                      { label: 'Under ₹500', limit: 500 },
                      { label: 'Under ₹1,000', limit: 1000 },
                      { label: 'Under ₹10,000', limit: 10000 }
                    ].map((b) => (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => setMaxPrice(b.limit)}
                        className={`px-2.5 py-1 rounded-xl font-extrabold whitespace-nowrap border transition-all ${
                          maxPrice === b.limit
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                        }`}
                      >
                        🏷️ {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Restaurants List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {loading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-28 bg-slate-100 dark:bg-slate-800 rounded-3xl animate-pulse" />
                      ))}
                    </div>
                  ) : filteredRestaurants.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400 space-y-2">
                      <div className="text-4xl">🍽️</div>
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">No Restaurants Found</h4>
                      <p className="text-xs">Try clearing your filters or search for another dish.</p>
                    </div>
                  ) : (
                    filteredRestaurants.map(r => (
                      <div
                        key={r.id}
                        onClick={() => {
                          setSelectedRestaurant(r);
                          setView('menu');
                        }}
                        className="bg-white dark:bg-slate-800/80 rounded-3xl border border-slate-200 dark:border-slate-700 p-4 hover:border-orange-500 hover:shadow-md cursor-pointer transition-all flex items-start justify-between gap-3 group"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-md">
                            {r.businessName.includes('Biryani') ? '🍛' : r.businessName.includes('Udupi') ? '🥞' : '🍔'}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors truncate">
                                {r.businessName}
                              </h4>
                              <span className="text-[10px] font-black bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                <Star className="w-3 h-3 fill-emerald-500 text-emerald-500" />
                                <span>{r.rating}</span>
                              </span>
                              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border ${
                                r.isOnline === false
                                  ? 'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                  : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              }`}>
                                {r.isOnline === false ? '🔴 Offline' : '🟢 Open'}
                              </span>
                              {r.withinRadius && (
                                <span className="text-[10px] font-black bg-orange-50 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800 px-1.5 py-0.5 rounded-md">
                                  📍 Nearby Partner
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                              {r.address ? `${r.address} • ` : ''}{r.description}
                            </p>

                            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-2">
                              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400 font-bold">
                                <Clock className="w-3 h-3" />
                                <span>{r.deliveryTime}</span>
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span>{r.isOutOfZone ? `${r.distanceKm} km (${r.city})` : `${r.distanceKm} km`}</span>
                              </span>
                              <span>•</span>
                              <span>{r.products.length} Dishes</span>
                            </div>
                          </div>
                        </div>

                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-orange-600 group-hover:translate-x-1 transition-all shrink-0 mt-3" />
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* VIEW 2: RESTAURANT MENU DISH SELECTOR                          */}
            {/* ============================================================== */}
            {view === 'menu' && selectedRestaurant && (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Restaurant Banner Info */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                  <div>
                    <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                      {selectedRestaurant.businessName}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      📍 {selectedRestaurant.address} • ⚡ {selectedRestaurant.deliveryTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-black bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 px-2.5 py-1 rounded-xl border border-emerald-300 dark:border-emerald-800">
                    <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                    <span>{selectedRestaurant.rating}</span>
                  </div>
                </div>

                {/* Dishes List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {selectedRestaurant.products
                    .filter((prod: any) => maxPrice === null || Number(prod.price) <= maxPrice)
                    .map((prod: any) => {
                    const cartQty = cart[prod.id]?.qty || 0;

                    return (
                      <div
                        key={prod.id}
                        className="bg-white dark:bg-slate-800/80 rounded-3xl border border-slate-200 dark:border-slate-700/80 p-4 flex items-start justify-between gap-3 shadow-sm hover:border-slate-300 transition-colors"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0 pr-2">
                          {/* Veg / Non-Veg Indicator Icon */}
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center shrink-0 ${
                                prod.isNonVeg
                                  ? 'border-red-600'
                                  : prod.isEgg
                                  ? 'border-amber-500'
                                  : 'border-emerald-600'
                              }`}
                              title={prod.isNonVeg ? 'Non-Veg' : prod.isEgg ? 'Contains Egg' : 'Pure Veg'}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  prod.isNonVeg
                                    ? 'bg-red-600'
                                    : prod.isEgg
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-600'
                                }`}
                              />
                            </span>

                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {prod.unit}
                            </span>
                          </div>

                          <h5 className="font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                            {prod.name}
                          </h5>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                              ₹{prod.price}
                            </span>
                            {prod.maxOrderQty && prod.maxOrderQty > 0 && (
                              <span className="text-[10px] font-black text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                                Max {prod.maxOrderQty}/order
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {prod.description}
                          </p>
                        </div>

                        {/* Dish Photo + Add to Cart Button (Zomato / Swiggy Style) */}
                        <div className="shrink-0 flex flex-col items-center relative pb-3">
                          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 flex items-center justify-center relative shadow-xs">
                            {prod.imageUrl ? (
                              <img
                                src={prod.imageUrl}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const el = e.currentTarget as HTMLImageElement;
                                  el.style.display = 'none';
                                  const sibling = el.nextElementSibling as HTMLElement | null;
                                  if (sibling) sibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <span
                              style={{ display: prod.imageUrl ? 'none' : 'flex' }}
                              className="text-3xl items-center justify-center"
                            >
                              {prod.isNonVeg ? '🍗' : prod.name?.toLowerCase().includes('biryani') ? '🍛' : prod.name?.toLowerCase().includes('dosa') ? '🥞' : prod.name?.toLowerCase().includes('burger') ? '🍔' : '🍲'}
                            </span>
                          </div>

                          {/* Add to Cart Stepper Button Overlapping Photo */}
                          <div className="absolute -bottom-1">
                            {cartQty === 0 ? (
                              <button
                                type="button"
                                onClick={() => handleAddToCart(prod, selectedRestaurant)}
                                className="px-5 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-orange-50 text-emerald-600 font-black text-xs shadow-md border border-slate-200 dark:border-slate-700 active:scale-95 transition-all flex items-center gap-1 uppercase tracking-wider"
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                <span>ADD</span>
                              </button>
                            ) : (
                              <div className="flex items-center gap-2 bg-emerald-600 text-white rounded-xl px-2.5 py-1 shadow-md">
                                <button
                                  onClick={() => handleRemoveFromCart(prod.id)}
                                  className="p-0.5 hover:bg-emerald-700 rounded active:scale-90 transition-all"
                                >
                                  <Minus className="w-3.5 h-3.5 stroke-[3]" />
                                </button>
                                <span className="font-mono font-black text-xs min-w-[16px] text-center">
                                  {cartQty}
                                </span>
                                <button
                                  onClick={() => handleAddToCart(prod, selectedRestaurant)}
                                  disabled={Boolean(prod.maxOrderQty && prod.maxOrderQty > 0 && cartQty >= prod.maxOrderQty)}
                                  title={prod.maxOrderQty && cartQty >= prod.maxOrderQty ? `Limit: Max ${prod.maxOrderQty} per order` : 'Add one more'}
                                  className="p-0.5 hover:bg-emerald-700 rounded active:scale-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* VIEW 3: FOOD CHECKOUT & BILL BREAKDOWN                         */}
            {/* ============================================================== */}
            {view === 'cart' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                {/* Delivery Pin */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-black uppercase tracking-wider text-slate-400 text-[10px]">
                      Delivery Location:
                    </span>
                    <span className="text-[10px] font-bold text-orange-600">📍 Live GPS Pin</span>
                  </div>
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {userCoords?.address || 'Current Location'}
                  </p>
                </div>

                {/* Items in Cart */}
                <div className="space-y-2">
                  <span className="font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase block">
                    Your Selected Dishes ({cartItemCount}):
                  </span>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 p-3">
                    {cartItems.map(({ product, qty }) => (
                      <div key={product.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center shrink-0 ${
                              product.isNonVeg ? 'border-red-600' : 'border-emerald-600'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                product.isNonVeg ? 'bg-red-600' : 'bg-emerald-600'
                              }`}
                            />
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                            {product.name}
                          </span>
                          {product.maxOrderQty && product.maxOrderQty > 0 && (
                            <span className="text-[9px] font-black text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800 shrink-0">
                              Max {product.maxOrderQty}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-700 rounded-xl px-2 py-0.5">
                            <button onClick={() => handleRemoveFromCart(product.id)} className="text-slate-500 hover:text-black">
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono font-bold">{qty}</span>
                            <button
                              onClick={() => handleAddToCart(product, { id: cartItems[0].restaurantId })}
                              disabled={Boolean(product.maxOrderQty && product.maxOrderQty > 0 && qty >= product.maxOrderQty)}
                              title={product.maxOrderQty && qty >= product.maxOrderQty ? `Limit: Max ${product.maxOrderQty} per order` : 'Add one more'}
                              className="text-slate-500 hover:text-black disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="font-mono font-black w-14 text-right">
                            ₹{product.price * qty}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cooking Instructions Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Special Cooking / Delivery Instructions (Optional):
                  </label>
                  <input
                    type="text"
                    value={cookingNotes}
                    onChange={(e) => setCookingNotes(e.target.value)}
                    placeholder="e.g. Less spicy, extra onions, ring doorbell once"
                    className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Bill Breakdown */}
                <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 text-xs space-y-2">
                  <span className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 block mb-1">
                    Bill Summary:
                  </span>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Item Subtotal</span>
                    <span className="font-mono">₹{itemsSubtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Restaurant Packaging Charge</span>
                    <span className="font-mono">₹{packagingFee}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>Delivery Partner Fee (Local Genie 2W)</span>
                    <span className="font-mono">{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between font-black text-sm text-slate-900 dark:text-white">
                    <span>To Pay</span>
                    <span className="font-mono text-orange-600 dark:text-orange-400">₹{totalPayable}</span>
                  </div>
                </div>

                {/* Payment Mode Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Select Payment Method:
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('UPI')}
                      className={`p-2.5 rounded-2xl border font-bold text-center transition-all ${
                        paymentMode === 'UPI'
                          ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-600 text-orange-600 dark:text-orange-400 ring-2 ring-orange-500/30'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      📱 Instant UPI / GPay / Paytm
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('COD')}
                      className={`p-2.5 rounded-2xl border font-bold text-center transition-all ${
                        paymentMode === 'COD'
                          ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-600 text-orange-600 dark:text-orange-400 ring-2 ring-orange-500/30'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      💵 Cash on Delivery (COD)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* BOTTOM FLOATING CART BAR                                      */}
            {/* ============================================================== */}
            {cartItemCount > 0 && (
              <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0 shadow-lg">
                {view !== 'cart' ? (
                  <button
                    onClick={() => setView('cart')}
                    className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 hover:from-orange-500 text-white font-extrabold text-xs shadow-lg shadow-orange-600/30 active:scale-95 transition-all flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4" />
                      <span>{cartItemCount} {cartItemCount === 1 ? 'Dish' : 'Dishes'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-sm font-black">₹{totalPayable}</span>
                      <span>• View Food Cart ➔</span>
                    </div>
                  </button>
                ) : (
                  <button
                    onClick={handleCheckout}
                    disabled={submittingOrder || selectedRestaurant?.isOnline === false}
                    className={`w-full py-3.5 px-4 rounded-2xl text-white font-black text-sm shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 ${
                      selectedRestaurant?.isOnline === false
                        ? 'bg-slate-400 dark:bg-slate-700 cursor-not-allowed shadow-none'
                        : 'bg-gradient-to-r from-orange-600 via-amber-600 to-red-600 hover:from-orange-500 shadow-orange-600/30'
                    }`}
                  >
                    <span>
                      {selectedRestaurant?.isOnline === false
                        ? '🔴 Kitchen is Currently Offline — Try Another Open Kitchen'
                        : submittingOrder
                        ? 'Sending Order to Kitchen...'
                        : `🚀 Place Food Order • ₹${totalPayable}`}
                    </span>
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
