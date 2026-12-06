'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useVendorAuth } from '../context/VendorAuthContext';
import { vendorApiRequest } from '../lib/api';
import { SHORTEDGE_SERVICES } from '../lib/services';
import { parseProductSpecs, serializeProductSpecs, SpecRow } from '../lib/productSpecs';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  Tag,
  UtensilsCrossed,
  Filter,
  RefreshCw,
  ShoppingBag,
  ExternalLink
} from 'lucide-react';

export interface VendorProduct {
  id: string;
  vendorId: string;
  categoryId: string;
  name: string;
  nameHi?: string | null;
  description?: string | null;
  price: number;
  unit: string;
  maxOrderQty?: number | null;
  inStock: boolean;
  imageUrl?: string | null;
  createdAt: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
}

export const POPULAR_PRESETS = [
  {
    name: 'Hyderabadi Chicken Dum Biryani',
    nameHi: 'हैदराबादी चिकन दम बिरयानी',
    categorySlug: 'food-delivery',
    price: 240,
    unit: 'Serves 1-2',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
    description: 'Slow-cooked aromatic basmati rice layered with tender spiced chicken. Served with spicy mirchi ka salan and cooling raita.',
    dietType: 'non-veg' as const,
    emoji: '🍗'
  },
  {
    name: 'Paneer Butter Masala & Naan',
    nameHi: 'पनीर बटर मसाला व बटर नान',
    categorySlug: 'food-delivery',
    price: 210,
    unit: '1 Meal Box',
    imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
    description: 'Fresh cottage cheese cubes cooked in rich silky tomato butter makhani gravy, served with 2 tandoori butter naans.',
    dietType: 'veg' as const,
    emoji: '🧀'
  },
  {
    name: 'Mysore Masala Butter Dosa',
    nameHi: 'मैसूर मसाला बटर डोसा',
    categorySlug: 'food-delivery',
    price: 95,
    unit: '1 Plate',
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
    description: 'Golden fermented crispy rice crepe coated with spiced red garlic chutney and mashed potato masala. Served with 3 chutneys & sambar.',
    dietType: 'veg' as const,
    emoji: '🥞'
  },
  {
    name: 'Crispy Crunchy Chicken Burger',
    nameHi: 'क्रिस्पी चिकन बर्गर',
    categorySlug: 'food-delivery',
    price: 160,
    unit: '1 Burger',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    description: 'Deep fried spiced chicken patty topped with fresh crunchy iceberg lettuce, melted cheese & house garlic sauce.',
    dietType: 'non-veg' as const,
    emoji: '🍔'
  },
  {
    name: 'Traditional South Indian Degree Filter Coffee',
    nameHi: 'ट्रेडिशनल फ़िल्टर कॉफ़ी',
    categorySlug: 'food-delivery',
    price: 35,
    unit: '1 Cup',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
    description: 'Chicory-infused freshly brewed decoction blended with hot frothed cow milk in traditional steel dabarah.',
    dietType: 'veg' as const,
    emoji: '☕'
  },
  {
    name: 'Fresh Chocolate Truffle Cake',
    nameHi: 'चॉकलेट ट्रफ़ल केक',
    categorySlug: 'bakery-pastry',
    price: 450,
    unit: '500g',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80',
    description: 'Rich dark chocolate ganache layered between soft moist chocolate sponge, decorated with chocolate shards.',
    dietType: 'veg' as const,
    emoji: '🎂'
  },
  {
    name: 'Nandini GoodLife Toned Milk 500ml',
    nameHi: 'नंदिनी टोंड दूध 500 मि.ली.',
    categorySlug: 'daily-subscriptions',
    price: 25,
    unit: '500ml Packet',
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80',
    description: 'Pure pasteurized homogenized fresh toned dairy milk delivered daily before 7:00 AM.',
    dietType: 'veg' as const,
    emoji: '🥛'
  },
  {
    name: 'Bisleri 20 Litre Mineral Water Can',
    nameHi: 'बिसलेरी 20 लीटर पानी का जार',
    categorySlug: 'daily-subscriptions',
    price: 80,
    unit: '20L Can',
    imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600&auto=format&fit=crop&q=80',
    description: 'Factory-sealed hygienic 20L mineral water jar delivered to your doorstep with empty can replacement.',
    dietType: 'general' as const,
    emoji: '💧'
  },
  {
    name: 'Aashirvaad Shudh Chakki Atta 5kg',
    nameHi: 'आशीर्वाद चक्की आटा 5 कि.ग्रा.',
    categorySlug: 'kirana-grocery',
    price: 265,
    unit: '5kg Bag',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
    description: '100% whole wheat grain flour with 0% maida for soft rotis and parathas.',
    dietType: 'veg' as const,
    emoji: '🌾'
  },
  {
    name: 'Fortune Sunlite Refined Sunflower Oil 1L',
    nameHi: 'फॉर्च्यून रिफाइंड सूरजमुखी तेल 1 ली.',
    categorySlug: 'kirana-grocery',
    price: 135,
    unit: '1 Litre Pouch',
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
    description: 'Healthy and light refined cooking oil enriched with natural vitamins A, D & E.',
    dietType: 'veg' as const,
    emoji: '🌻'
  }
];

export default function VendorProductCatalog() {
  const { vendor, t } = useVendorAuth();

  const [products, setProducts] = useState<VendorProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [brokenImgIds, setBrokenImgIds] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'instock' | 'outstock'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Inline Quick Price Editing State
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [inlinePriceVal, setInlinePriceVal] = useState('');

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<VendorProduct | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('1 item');
  const [maxOrderQty, setMaxOrderQty] = useState('');
  const [inStock, setInStock] = useState(true);
  const [categorySlug, setCategorySlug] = useState('kirana-grocery');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dietType, setDietType] = useState<'veg' | 'non-veg' | 'egg' | 'general'>('general');

  // Rich Instamart-Style Product Specs
  const [specType, setSpecType] = useState<'food' | 'general'>('food');
  const [brand, setBrand] = useState('');
  const [mrp, setMrp] = useState('');
  const [highlights, setHighlights] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [nutritionRows, setNutritionRows] = useState<SpecRow[]>([]);
  const [storageText, setStorageText] = useState('');
  const [generalSpecs, setGeneralSpecs] = useState<SpecRow[]>([]);

  // Action Status
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch Vendor Products
  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await vendorApiRequest('/commerce/products/my');
      if (res.success && res.products) {
        setProducts(res.products);
      }
    } catch (err: any) {
      console.warn('Failed to load vendor products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vendor) {
      loadProducts();
    } else {
      setProducts([]);
      setLoading(false);
    }
  }, [vendor]);

  // Vendor's available categories (from profile or defaults)
  const vendorCategories = React.useMemo(() => {
    const slugs = (vendor?.categories || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const relevant = SHORTEDGE_SERVICES.filter(s =>
      slugs.includes(s.id) || s.pillar === 'food' || s.engine === 'commerce'
    );

    if (relevant.length === 0) {
      return SHORTEDGE_SERVICES.filter(s => s.pillar === 'food' || s.engine === 'commerce');
    }
    return relevant;
  }, [vendor]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setName('');
    setNameHi('');
    setDescription('');
    setPrice('');
    setUnit('1 item');
    setMaxOrderQty('');
    setInStock(true);
    setCategorySlug(vendorCategories[0]?.id || 'kirana-grocery');
    setImageUrl('');
    setImageFile(null);
    setImagePreview(null);
    setDietType('general');
    setSpecType('food');
    setBrand('');
    setMrp('');
    setHighlights('');
    setIngredientsText('');
    setNutritionRows([]);
    setStorageText('');
    setGeneralSpecs([]);
    setFeedbackMsg(null);
    setModalOpen(true);
  };

  // Fast 1-Tap Apply Preset
  const handleApplyPreset = (preset: typeof POPULAR_PRESETS[0]) => {
    setEditingProduct(null);
    setName(preset.name);
    setNameHi(preset.nameHi);
    setDescription(preset.description);
    setPrice(preset.price.toString());
    setUnit(preset.unit);
    setMaxOrderQty('10');
    setInStock(true);
    setCategorySlug(preset.categorySlug);
    setImageUrl(preset.imageUrl);
    setImageFile(null);
    setImagePreview(preset.imageUrl);
    setDietType(preset.dietType);
    setSpecType('food');
    setBrand('');
    setMrp('');
    setHighlights('');
    setIngredientsText('');
    setNutritionRows([]);
    setStorageText('');
    setGeneralSpecs([]);
    setFeedbackMsg(null);
    setModalOpen(true);
  };

  // Save Inline Quick Price
  const handleSaveInlinePrice = async (id: string) => {
    const num = parseFloat(inlinePriceVal);
    if (isNaN(num) || num < 0) return;

    try {
      const res = await vendorApiRequest(`/commerce/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ price: num })
      });
      if (res.success && res.product) {
        setProducts(prev => prev.map(item => item.id === id ? { ...item, price: num } : item));
        setEditingPriceId(null);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update price');
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (p: VendorProduct) => {
    const parsedSpecs = parseProductSpecs(p.description);
    setEditingProduct(p);
    setName(p.name);
    setNameHi(p.nameHi || '');
    setDescription(parsedSpecs.description);
    setSpecType(parsedSpecs.productType);
    setBrand(parsedSpecs.brand || '');
    setMrp(parsedSpecs.mrp ? String(parsedSpecs.mrp) : '');
    setHighlights(parsedSpecs.highlights || '');
    setIngredientsText(parsedSpecs.ingredients?.join(', ') || '');
    setNutritionRows(parsedSpecs.nutrition || []);
    setStorageText(parsedSpecs.storage?.join('\n') || '');
    setGeneralSpecs(parsedSpecs.specs || []);
    setPrice(p.price.toString());
    setUnit(p.unit || '1 item');
    setMaxOrderQty(p.maxOrderQty ? String(p.maxOrderQty) : '');
    setInStock(p.inStock);
    setCategorySlug(p.category?.slug || 'kirana-grocery');
    setImageUrl(p.imageUrl || '');
    setImageFile(null);
    setImagePreview(p.imageUrl || null);

    const descLower = (p.description || '').toLowerCase();
    const nameLower = p.name.toLowerCase();
    if (descLower.includes('non-veg') || descLower.includes('chicken') || descLower.includes('mutton') || nameLower.includes('chicken')) {
      setDietType('non-veg');
    } else if (descLower.includes('egg') || nameLower.includes('egg')) {
      setDietType('egg');
    } else if (descLower.includes('pure veg') || descLower.includes('veg')) {
      setDietType('veg');
    } else {
      setDietType('general');
    }

    setFeedbackMsg(null);
    setModalOpen(true);
  };

  // Handle Image File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  // Toggle Live Stock Switch
  const handleToggleStock = async (p: VendorProduct) => {
    try {
      setTogglingId(p.id);
      const nextStock = !p.inStock;
      const res = await vendorApiRequest(`/commerce/products/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ inStock: nextStock })
      });

      if (res.success) {
        setProducts(prev =>
          prev.map(item => (item.id === p.id ? { ...item, inStock: nextStock } : item))
        );
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update stock status');
    } finally {
      setTogglingId(null);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from your menu?`)) {
      return;
    }

    try {
      setDeletingId(id);
      const res = await vendorApiRequest(`/commerce/products/${id}`, {
        method: 'DELETE'
      });

      if (res.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  // Save (Create or Update)
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);

    if (!name.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Product / dish name is required.' });
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice < 0) {
      setFeedbackMsg({ type: 'error', text: 'Please enter a valid price.' });
      return;
    }

    try {
      setSubmitting(true);

      let plainDesc = description.trim();
      if (dietType === 'veg' && !plainDesc.toLowerCase().includes('veg')) {
        plainDesc = plainDesc ? `[Pure Veg] ${plainDesc}` : 'Pure Veg';
      } else if (dietType === 'non-veg' && !plainDesc.toLowerCase().includes('non-veg')) {
        plainDesc = plainDesc ? `[Non-Veg] ${plainDesc}` : 'Non-Veg';
      } else if (dietType === 'egg' && !plainDesc.toLowerCase().includes('egg')) {
        plainDesc = plainDesc ? `[Contains Egg] ${plainDesc}` : 'Contains Egg';
      }

      const parsedMrp = parseFloat(mrp);
      const finalDescription = serializeProductSpecs({
        productType: specType,
        brand: brand.trim() || undefined,
        mrp: !isNaN(parsedMrp) && parsedMrp > numPrice ? parsedMrp : undefined,
        highlights: highlights.trim() || undefined,
        ingredients:
          specType === 'food'
            ? ingredientsText.split(/[\n,]+/).map(s => s.trim()).filter(Boolean)
            : undefined,
        nutrition:
          specType === 'food'
            ? nutritionRows.filter(r => r.label.trim() && r.value.trim())
            : undefined,
        storage:
          specType === 'food'
            ? storageText.split('\n').map(s => s.trim()).filter(Boolean)
            : undefined,
        specs:
          specType === 'general'
            ? generalSpecs.filter(r => r.label.trim() && r.value.trim())
            : undefined,
        description: plainDesc
      });

      const formData = new FormData();
      formData.append('name', name.trim());
      if (nameHi.trim()) formData.append('nameHi', nameHi.trim());
      formData.append('description', finalDescription);
      formData.append('price', numPrice.toString());
      formData.append('unit', unit.trim() || '1 item');
      formData.append('maxOrderQty', maxOrderQty.trim());
      formData.append('inStock', inStock ? 'true' : 'false');
      formData.append('categorySlug', categorySlug);

      if (imageFile) {
        formData.append('image', imageFile);
      } else if (imageUrl.trim()) {
        formData.append('imageUrl', imageUrl.trim());
      }

      if (editingProduct) {
        // Update
        const res = await vendorApiRequest(`/commerce/products/${editingProduct.id}`, {
          method: 'PATCH',
          body: formData
        });

        if (res.success && res.product) {
          setProducts(prev =>
            prev.map(item => (item.id === editingProduct.id ? res.product : item))
          );
          setModalOpen(false);
        } else {
          setFeedbackMsg({ type: 'error', text: res.error || 'Failed to update product' });
        }
      } else {
        // Create
        const res = await vendorApiRequest('/commerce/products', {
          method: 'POST',
          body: formData
        });

        if (res.success && res.product) {
          setProducts(prev => [res.product, ...prev]);
          setModalOpen(false);
        } else {
          setFeedbackMsg({ type: 'error', text: res.error || 'Failed to add product' });
        }
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Operation failed' });
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    if (stockFilter === 'instock' && !p.inStock) return false;
    if (stockFilter === 'outstock' && p.inStock) return false;
    if (categoryFilter !== 'all' && p.category?.slug !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.nameHi && p.nameHi.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        p.unit.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const inStockCount = products.filter(p => p.inStock).length;
  const outOfStockCount = products.length - inStockCount;

  return (
    <div className="space-y-4">
      {/* Top Banner / Actions Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-orange-500/10 text-orange-500 font-black text-lg">
                🏷️
              </span>
              <div>
                <h2 className="font-black text-lg sm:text-xl text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>Store Catalog & Menu Management</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {products.length} Items
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Add your restaurant dishes, bakery items, kirana groceries, or farm packs. Customers see these live in their app!
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadProducts}
              disabled={loading}
              className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all active:scale-95"
              title="Refresh Catalog"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-extrabold shadow-md shadow-orange-500/25 transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>+ Add Product / Dish</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs font-semibold">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-2xl text-center">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Total Items</div>
            <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">{products.length}</div>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/30 p-2.5 rounded-2xl text-center border border-emerald-200 dark:border-emerald-900/50">
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-bold">In Stock</div>
            <div className="text-base font-black text-emerald-700 dark:text-emerald-300 mt-0.5">{inStockCount}</div>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-2xl text-center border border-amber-200 dark:border-amber-900/50">
            <div className="text-[10px] text-amber-600 dark:text-amber-400 uppercase tracking-wider font-bold">Out of Stock</div>
            <div className="text-base font-black text-amber-700 dark:text-amber-300 mt-0.5">{outOfStockCount}</div>
          </div>
        </div>
      </div>

      {/* 1-Tap Fast Preset Library Carousel */}
      <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-slate-900/10 border border-orange-500/20 rounded-3xl p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-black text-orange-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fast 1-Tap Presets (Add Popular Indian Dishes &amp; Staples)</span>
          </div>
          <span className="text-[10px] text-slate-400 font-bold">Tap any item to prefill &amp; publish</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {POPULAR_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-orange-500 hover:shadow-md transition-all shrink-0 active:scale-95 group text-left"
            >
              <img
                src={preset.imageUrl}
                alt={preset.name}
                className="w-8 h-8 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 pr-1">
                <div className="font-extrabold text-[11px] text-slate-800 dark:text-white truncate max-w-[130px] group-hover:text-orange-500 transition-colors">
                  {preset.name}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                  <span className="text-emerald-600 dark:text-emerald-400 font-black">₹{preset.price}</span>
                  <span>•</span>
                  <span>{preset.unit}</span>
                </div>
              </div>
              <Plus className="w-3.5 h-3.5 text-orange-500 shrink-0 ml-1" />
            </button>
          ))}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search your products by dish, item, unit, or tag..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Stock status filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
          {[
            { id: 'all', label: `All (${products.length})` },
            { id: 'instock', label: `In Stock (${inStockCount})` },
            { id: 'outstock', label: `Out of Stock (${outOfStockCount})` }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setStockFilter(f.id as any)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                stockFilter === f.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product List Grid (Blinkit / Zomato card layout) */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
          <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Loading your store catalog & menu...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl p-10 sm:p-14 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-orange-500/10 border border-orange-500/20 text-orange-500 flex items-center justify-center mx-auto text-3xl">
            🍲
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              {searchQuery || stockFilter !== 'all' ? 'No products match your filter' : 'Your Menu / Catalog is Empty'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1">
              {searchQuery || stockFilter !== 'all'
                ? 'Try clearing the search or changing the stock filter.'
                : 'Start adding items to your shop. Whether it is biryani, bread, milk, or fresh produce, upload your dishes and get direct doorstep orders!'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-black shadow-lg shadow-orange-500/25 transition-all inline-flex items-center gap-2 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Add Your First Dish / Product</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredProducts.map(p => {
            const descLower = (p.description || '').toLowerCase();
            const nameLower = p.name.toLowerCase();
            const isNonVeg = descLower.includes('non-veg') || descLower.includes('chicken') || descLower.includes('mutton') || nameLower.includes('chicken') || nameLower.includes('mutton');
            const isEgg = descLower.includes('egg') || nameLower.includes('egg');
            const isVeg = !isNonVeg && !isEgg && (descLower.includes('veg') || true);

            return (
              <div
                key={p.id}
                className={`bg-white dark:bg-slate-900 border rounded-3xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden ${
                  p.inStock
                    ? 'border-slate-200 dark:border-slate-800'
                    : 'border-amber-300 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/10'
                }`}
              >
                <div>
                  {/* Top Image + Quick Actions Header */}
                  <div className="flex items-start gap-3">
                    {/* Thumbnail Image */}
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                      {p.imageUrl && !brokenImgIds[p.id] ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-cover"
                          onError={() => {
                            setBrokenImgIds(prev => ({ ...prev, [p.id]: true }));
                          }}
                        />
                      ) : (
                        <span className="text-3xl">
                          {p.category?.slug?.includes('food') || p.category?.slug?.includes('tiffin') || p.category?.slug?.includes('pickle')
                            ? '🍛'
                            : p.category?.slug?.includes('bake') || p.category?.slug?.includes('cake')
                            ? '🎂'
                            : p.category?.slug?.includes('sub')
                            ? '🥛'
                            : '📦'}
                        </span>
                      )}

                      {/* Out of Stock Overlay Badge */}
                      {!p.inStock && (
                        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-1 text-center">
                          <span className="text-[9px] font-black uppercase text-amber-300 leading-tight">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Title & Metadata */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        {/* Food Veg/Non-Veg Badge (Zomato/Swiggy Standard) */}
                        {isNonVeg ? (
                          <span className="w-3.5 h-3.5 border border-red-600 rounded flex items-center justify-center p-0.5 shrink-0" title="Non-Veg">
                            <span className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                          </span>
                        ) : isEgg ? (
                          <span className="w-3.5 h-3.5 border border-amber-600 rounded flex items-center justify-center p-0.5 shrink-0" title="Contains Egg">
                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                          </span>
                        ) : (
                          <span className="w-3.5 h-3.5 border border-emerald-600 rounded flex items-center justify-center p-0.5 shrink-0" title="Pure Veg">
                            <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                          </span>
                        )}

                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider truncate">
                          {p.category?.name || 'Store Item'}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white leading-tight truncate">
                        {p.name}
                      </h4>

                      {p.nameHi && (
                        <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate">
                          {p.nameHi}
                        </p>
                      )}

                      {editingPriceId === p.id ? (
                        <div className="flex items-center gap-1.5 mt-1.5" onClick={(e) => e.stopPropagation()}>
                          <span className="text-xs font-bold text-slate-400">₹</span>
                          <input
                            type="number"
                            value={inlinePriceVal}
                            onChange={(e) => setInlinePriceVal(e.target.value)}
                            className="w-16 px-2 py-0.5 text-xs font-black bg-slate-100 dark:bg-slate-800 rounded border border-orange-500 text-slate-900 dark:text-white focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveInlinePrice(p.id)}
                            className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-500 text-[10px]"
                            title="Save Price"
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPriceId(null)}
                            className="p-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px]"
                            title="Cancel"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => {
                            setEditingPriceId(p.id);
                            setInlinePriceVal(p.price.toString());
                          }}
                          className="flex items-center gap-2 mt-1.5 cursor-pointer group/price"
                          title="Click to quick-edit price"
                        >
                          <span className="font-black text-base text-slate-900 dark:text-white group-hover/price:text-orange-500 transition-colors flex items-center gap-1">
                            ₹{p.price}
                            <Edit2 className="w-3 h-3 text-slate-400 opacity-60 group-hover/price:opacity-100 transition-opacity" />
                          </span>
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                            {p.unit}
                          </span>
                          {p.maxOrderQty && p.maxOrderQty > 0 && (
                            <span className="text-[10px] font-black text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-lg border border-amber-200 dark:border-amber-800">
                              Max {p.maxOrderQty}/order
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description / Ingredients */}
                  {p.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-2.5 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-2 rounded-xl">
                      {p.description}
                    </p>
                  )}
                </div>

                {/* Bottom Status & Controls Bar */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  {/* In-Stock Switch */}
                  <button
                    type="button"
                    onClick={() => handleToggleStock(p)}
                    disabled={togglingId === p.id}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                      p.inStock
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${p.inStock ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                    <span>{togglingId === p.id ? 'Updating...' : p.inStock ? 'In Stock' : 'Sold Out'}</span>
                  </button>

                  {/* Edit & Delete Buttons */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(p)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all"
                      title="Edit Product"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      disabled={deletingId === p.id}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/50 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-bold transition-all"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ============================================================= */}
      {/* ADD / EDIT PRODUCT MODAL (Blinkit / Zomato Merchant Spec) */}
      {/* ============================================================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-black">
                  {editingProduct ? '✏️' : '✨'}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    {editingProduct ? 'Edit Product / Dish' : 'Add New Dish or Product'}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Will appear live on the ShortEdge customer storefront
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveProduct} className="p-5 overflow-y-auto flex-1 space-y-4">
              {feedbackMsg && (
                <div
                  className={`p-3 rounded-2xl text-xs flex items-center gap-2 ${
                    feedbackMsg.type === 'error'
                      ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800'
                      : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{feedbackMsg.text}</span>
                </div>
              )}

              {/* Photo Upload & Preview */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Dish / Product Photo
                </label>
                <div className="flex items-center gap-3">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-orange-500 bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center cursor-pointer transition-all shrink-0 overflow-hidden relative group"
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <ImageIcon className="w-5 h-5 text-slate-400 group-hover:text-orange-500 transition-colors" />
                        <span className="text-[9px] font-bold text-slate-400 mt-1">Upload</span>
                      </>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="flex-1 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all"
                    >
                      Choose from Device
                    </button>
                    <input
                      type="url"
                      placeholder="Or paste online image URL (https://...)"
                      value={imageUrl}
                      onChange={e => {
                        setImageUrl(e.target.value);
                        setImagePreview(e.target.value || null);
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* Product Name (English & Hindi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dish / Item Name (English) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Special Hyderabadi Chicken Dum Biryani"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Name in Regional Language (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. हैदराबादी चिकन बिरयानी"
                    value={nameHi}
                    onChange={e => setNameHi(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Price & Serving Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Price (₹ INR) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      placeholder="e.g. 240"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      required
                      className="w-full pl-7 pr-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Portion / Unit *
                  </label>
                  <select
                    value={unit}
                    onChange={e => setUnit(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="1 Plate">1 Plate (Full)</option>
                    <option value="Half Plate">Half Plate</option>
                    <option value="1 item">1 Item / Piece</option>
                    <option value="500g">500 grams</option>
                    <option value="1 kg">1 kg Pack</option>
                    <option value="5 kg">5 kg Bag</option>
                    <option value="1 Litre">1 Litre</option>
                    <option value="500ml">500 ml</option>
                    <option value="Pack of 2">Pack of 2</option>
                    <option value="Pack of 4">Pack of 4</option>
                    <option value="Pack of 6">Pack of 6</option>
                    <option value="1 Box">1 Box / Jar</option>
                    <option value="1 Tiffin (Full Meal)">1 Tiffin (Full Meal)</option>
                  </select>
                </div>
              </div>

              {/* Maximum Order Quantity Per Customer Limit */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-black text-slate-800 dark:text-slate-100">
                      Max Quantity Per Order (Customer Limit)
                    </label>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Set maximum units a customer can add per order (leave blank for unlimited)
                    </p>
                  </div>
                  <input
                    type="number"
                    min="1"
                    placeholder="No limit"
                    value={maxOrderQty}
                    onChange={(e) => setMaxOrderQty(e.target.value)}
                    className="w-24 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white text-center focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: 'No Limit', val: '' },
                    { label: 'Max 2', val: '2' },
                    { label: 'Max 5', val: '5' },
                    { label: 'Max 10', val: '10' },
                    { label: 'Max 20', val: '20' }
                  ].map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => setMaxOrderQty(q.val)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black border transition-all ${
                        maxOrderQty === q.val
                          ? 'bg-orange-600 text-white border-orange-600'
                          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-orange-400'
                      }`}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Service / Menu Category *
                </label>
                <select
                  value={categorySlug}
                  onChange={e => setCategorySlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {vendorCategories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                  {!vendorCategories.some(c => c.id === 'kirana-grocery') && (
                    <option value="kirana-grocery">🛒 Local Kirana &amp; Supermarket Delivery</option>
                  )}
                  {!vendorCategories.some(c => c.id === 'food-delivery') && (
                    <option value="food-delivery">🍔 Restaurants &amp; Hot Food Delivery</option>
                  )}
                  {!vendorCategories.some(c => c.id === 'home-tiffin-dabba') && (
                    <option value="home-tiffin-dabba">🍱 Daily Home-Cooked Tiffins &amp; Dabbas</option>
                  )}
                  {!vendorCategories.some(c => c.id === 'home-bakes-cakes') && (
                    <option value="home-bakes-cakes">🎂 Custom Home Bakes &amp; Designer Cakes</option>
                  )}
                  {!vendorCategories.some(c => c.id === 'daily-subscriptions') && (
                    <option value="daily-subscriptions">🥛 Daily Water (20L Can) &amp; Milk</option>
                  )}
                </select>
              </div>

              {/* Food Dietary Type */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Dietary Classification (Zomato / Swiggy standard)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'veg', label: 'Pure Veg', color: 'text-emerald-600 border-emerald-500 bg-emerald-500/10' },
                    { id: 'non-veg', label: 'Non-Veg', color: 'text-red-600 border-red-500 bg-red-500/10' },
                    { id: 'egg', label: 'Egg', color: 'text-amber-600 border-amber-500 bg-amber-500/10' },
                    { id: 'general', label: 'General / Non-Food', color: 'text-slate-600 border-slate-400 bg-slate-500/10' }
                  ].map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDietType(d.id as any)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-extrabold border transition-all text-center ${
                        dietType === d.id
                          ? `${d.color} ring-2 ring-orange-500/40 font-black`
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description / Highlights */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description / Ingredients / Taste Profile
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Prepared with authentic basmati rice, tender chicken, freshly ground spices. Served with raita and spicy salan."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                />
              </div>

              {/* Rich Product Specs (Instamart Style: Nutrition / Ingredients / Storage / Electronics Specs) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-black text-xs text-slate-900 dark:text-white block">
                      Rich Product Details (Optional)
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Shows Brand, % OFF, Nutrition/Ingredients or Tech Specs to customers
                    </span>
                  </div>
                  <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 text-[10px] font-black">
                    <button
                      type="button"
                      onClick={() => setSpecType('food')}
                      className={`px-2.5 py-1 ${specType === 'food' ? 'bg-orange-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}`}
                    >
                      🥛 Food / Grocery
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpecType('general')}
                      className={`px-2.5 py-1 ${specType === 'general' ? 'bg-orange-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}`}
                    >
                      📱 Electronics / Other
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Brand (e.g. Milky Mist)"
                    value={brand}
                    onChange={e => setBrand(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="MRP ₹ (for % OFF)"
                    value={mrp}
                    onChange={e => setMrp(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <input
                    type="text"
                    placeholder="Tagline (e.g. Thick & creamy)"
                    value={highlights}
                    onChange={e => setHighlights(e.target.value)}
                    className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {specType === 'food' ? (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Ingredients (comma or new-line separated)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Fresh milk, Active cultures (Lactobacillus)"
                        value={ingredientsText}
                        onChange={e => setIngredientsText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                          Nutritional Information
                        </label>
                        <button
                          type="button"
                          onClick={() => setNutritionRows(prev => [...prev, { label: '', value: '' }])}
                          className="text-[11px] font-black text-orange-600 hover:text-orange-700"
                        >
                          + Add Row
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {nutritionRows.map((row, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Nutrient (e.g. Energy)"
                              value={row.label}
                              onChange={e => setNutritionRows(prev => prev.map((r, i) => i === idx ? { ...r, label: e.target.value } : r))}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                            />
                            <input
                              type="text"
                              placeholder="Value (e.g. 60 kcal)"
                              value={row.value}
                              onChange={e => setNutritionRows(prev => prev.map((r, i) => i === idx ? { ...r, value: e.target.value } : r))}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                            />
                            <button
                              type="button"
                              onClick={() => setNutritionRows(prev => prev.filter((_, i) => i !== idx))}
                              className="p-1 text-slate-400 hover:text-red-500"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Storage Instructions (one per line)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Store in a cool, dry place&#10;Shelf life: 7 to 15 days when refrigerated"
                        value={storageText}
                        onChange={e => setStorageText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white resize-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        Key Specifications (RAM, Battery, Warranty, etc.)
                      </label>
                      <button
                        type="button"
                        onClick={() => setGeneralSpecs(prev => [...prev, { label: '', value: '' }])}
                        className="text-[11px] font-black text-orange-600 hover:text-orange-700"
                      >
                        + Add Spec
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {generalSpecs.map((row, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Spec (e.g. Battery)"
                            value={row.label}
                            onChange={e => setGeneralSpecs(prev => prev.map((r, i) => i === idx ? { ...r, label: e.target.value } : r))}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. 6000 mAh)"
                            value={row.value}
                            onChange={e => setGeneralSpecs(prev => prev.map((r, i) => i === idx ? { ...r, value: e.target.value } : r))}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setGeneralSpecs(prev => prev.filter((_, i) => i !== idx))}
                            className="p-1 text-slate-400 hover:text-red-500"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* In-Stock Switch */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="font-extrabold text-xs text-slate-900 dark:text-white block">
                    Available for Immediate Ordering
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    If toggled off, customers will see it marked as "Sold Out"
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInStock(!inStock)}
                  className={`w-12 h-7 rounded-full p-1 transition-colors ${
                    inStock ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      inStock ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-black text-xs shadow-lg shadow-orange-500/30 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 stroke-[3]" />
                  )}
                  <span>{submitting ? 'Saving to Catalog...' : editingProduct ? 'Update Dish Details' : 'Publish Dish to Live Store'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
