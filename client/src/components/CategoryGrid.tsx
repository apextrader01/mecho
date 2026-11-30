'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { SERVICE_NAME_TRANSLATIONS } from '../lib/i18n';
import {
  Fuel,
  Wrench,
  Pill,
  PackageCheck,
  Truck,
  Paintbrush,
  Armchair,
  Car,
  ShoppingBag,
  CalendarDays,
  UserCheck,
  Zap,
  Droplets,
  Wind,
  Sparkles,
  Search,
  ChevronRight,
  ShieldAlert,
  Flame,
  CheckCircle2,
  GraduationCap,
  Camera,
  PartyPopper,
  UtensilsCrossed,
  Cake,
  Laptop,
  Palette,
  Video,
  Calculator,
  Music,
  Dumbbell,
  HeartHandshake,
  Mic,
  MicOff
} from 'lucide-react';

import { SosModalType } from './SosSection';

// Icon Map for all services
const iconMap: Record<string, any> = {
  Fuel,
  Wrench,
  Pill,
  PackageCheck,
  Truck,
  Paintbrush,
  Armchair,
  Car,
  ShoppingBag,
  CalendarSync: CalendarDays,
  UserCheck,
  Zap,
  Droplets,
  Wind,
  Sparkles,
  GraduationCap,
  Camera,
  PartyPopper,
  UtensilsCrossed,
  Cake,
  Laptop,
  Palette,
  Video,
  Calculator,
  Music,
  Dumbbell,
  HeartHandshake
};

// Helper to sanitize legacy "24/7 emergency" names
const cleanServiceName = (name: string) => {
  return name
    .replace(/^24\/7\s+/i, '')
    .replace(/Emergency\s+/i, '')
    .replace(/& Power Breakdown/i, '& Electricals')
    .replace(/& Night Chemist/i, '& Healthcare')
    .trim();
};

// Canonical 28 Services across all 6 Pillars
const CANONICAL_SERVICES = [
  // --- 1. HOME & REPAIR (🛠️) ---
  { id: '1', slug: 'electrician-services', name: 'Electrician & Home Electricals', nameHi: 'इलेक्ट्रीशियन व वायरिंग कार्य', icon: 'Zap', engineType: 'ENGINE_A_DISPATCH', basePrice: 149, description: 'MCB tripping, switchboard replacement, fan repair & power line diagnostics' },
  { id: '2', slug: 'plumbing-services', name: 'Plumbing & Water Leak Repair', nameHi: 'प्लंबर व लीकेज मरम्मत', icon: 'Droplets', engineType: 'ENGINE_A_DISPATCH', basePrice: 149, description: 'Burst pipe repair, leaking taps, water pump motor fixing & drain unblocking' },
  { id: '3', slug: 'ac-appliance-repair', name: 'AC Service, Gas Refill & Appliances', nameHi: 'एसी सर्विसिंग व घरेलू उपकरण', icon: 'Wind', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Split/Window AC deep foam jet cleaning, cooling gas refill & appliance repairs' },
  { id: '4', slug: 'painting-services', name: 'House Paint & Wall Textures', nameHi: 'घर की पुताई व डिस्टेंपर', icon: 'Paintbrush', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Itemized bidding for 1BHK/2BHK/Villa painting, textures & waterproofing' },
  { id: '5', slug: 'furniture-interiors', name: 'Custom Carpentry & Modular Interiors', nameHi: 'कस्टम फर्नीचर व बढ़ई कार्य', icon: 'Armchair', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Modular kitchen, wardrobes, wooden tables & customized interior woodcraft' },
  { id: '6', slug: 'vehicle-servicing', name: 'Car Denting, Painting & Bodywork', nameHi: 'गाड़ी डेंटिंग व पेंटिंग', icon: 'Car', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Upload damage photos to get transparent itemized bids from verified body shops' },
  { id: '7', slug: 'cleaning-pest-control', name: 'Deep House Cleaning & Pest Control', nameHi: 'घर की डीप क्लीनिंग', icon: 'Sparkles', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Bathroom deep disinfection, kitchen degreasing, sofa shampoo & pest control' },
  { id: '8', slug: 'roadside-puncture', name: 'Roadside Assistance & Tyre Puncture', nameHi: 'पंक्चर व रोडसाइड सहायता', icon: 'Wrench', engineType: 'ENGINE_A_DISPATCH', basePrice: 200, description: 'On-site mobile puncture repair, battery jumpstart, key lockout & mechanic assist' },
  { id: '9', slug: 'emergency-fuel', name: 'Highway Fuel Assist & Delivery', nameHi: 'पेट्रोल/डीजल डिलीवरी', icon: 'Fuel', engineType: 'ENGINE_A_DISPATCH', basePrice: 150, description: '2-5 Litres reach-to-pump petrol or diesel runner directly to your vehicle' },
  { id: '10', slug: 'local-genie', name: 'Local Genie (Pickup & Drop Courier)', nameHi: 'लोकल पार्सल पिकअप व ड्राप', icon: 'PackageCheck', engineType: 'ENGINE_A_DISPATCH', basePrice: 50, description: 'Point-to-point courier for documents, keys, chargers, lunch tiffins & packages' },
  { id: '11', slug: 'goods-auto-booking', name: 'Mini-Truck & Goods Auto (Tata Ace)', nameHi: 'छोटा हाथी व लोडिंग ऑटो', icon: 'Truck', engineType: 'ENGINE_A_DISPATCH', basePrice: 350, description: 'Tata Ace (Chota Hathi), Ape Auto 3-Wheeler for house shifting, cargo & furniture' },
  { id: '31', slug: 'passenger-auto', name: 'Passenger Auto Rickshaw on Call', nameHi: 'ऑटो रिक्शा (मीटर व लोकल सवारी)', icon: 'Car', engineType: 'ENGINE_A_DISPATCH', basePrice: 30, description: 'Local passenger auto-rickshaw on call for daily city commute, errands & railway station' },
  { id: '32', slug: 'heavy-commercial-truck', name: 'Heavy Commercial Truck (Tata 407 / 14ft)', nameHi: 'भारी मालवाहक ट्रक व आइशर', icon: 'Truck', engineType: 'ENGINE_A_DISPATCH', basePrice: 750, description: 'Tata 407 / 14ft Eicher for heavy steel, timber, industrial materials & commercial loads' },
  { id: '12', slug: 'acting-drivers', name: 'Acting Drivers on Call', nameHi: 'ड्राइवर ऑन कॉल (प्रति घंटा)', icon: 'UserCheck', engineType: 'ENGINE_A_DISPATCH', basePrice: 150, description: 'Verified drivers for personal manual/automatic cars for city, night & outstation' },
  { id: '13', slug: 'emergency-pharmacy', name: 'Pharmacy & Medicine Delivery', nameHi: 'दवाइयाँ होम डिलीवरी', icon: 'Pill', engineType: 'ENGINE_A_DISPATCH', basePrice: 60, description: 'Prescription medicines and healthcare supplies delivered in 30 mins' },

  // --- 2. RESTAURANTS & HOT FOOD DELIVERY (🍔) ---
  { id: '30', slug: 'food-delivery', name: 'Restaurants & Hot Food Delivery', nameHi: 'रेस्टोरेंट व गरमा-गरम खाना', icon: 'UtensilsCrossed', engineType: 'ENGINE_C_COMMERCE', basePrice: 35, description: 'Order biryani, dosas, thalis, burgers & meals from local restaurants with 25-30 min delivery' },

  // --- 3. MADE FROM HOME & CLOUD KITCHEN (🍱) ---
  { id: '14', slug: 'home-tiffin-dabba', name: 'Daily Home-Cooked Tiffins & Dabbas', nameHi: 'घर का बना टिफिन व डब्बा', icon: 'UtensilsCrossed', engineType: 'ENGINE_C_SUBSCRIPTION', basePrice: 120, description: 'Pure hygienic vegetarian & home-style meals delivered daily for lunch & dinner' },
  { id: '15', slug: 'home-bakes-cakes', name: 'Custom Home Bakes & Designer Cakes', nameHi: 'होममेड डिजाइनर केक व पेस्ट्री', icon: 'Cake', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Fresh artisanal birthday cakes, sourdough & celebration pastries from local home bakers' },
  { id: '16', slug: 'homemade-pickles-snacks', name: 'Traditional Homemade Pickles & Podis', nameHi: 'पारंपरिक घर का बना अचार व पोडी', icon: 'UtensilsCrossed', engineType: 'ENGINE_C_COMMERCE', basePrice: 150, description: 'Authentic small-batch podis, cold-pressed oils, organic ghee & grandmother pickles' },
  { id: '29', slug: 'handmade-home-products', name: 'Handmade Crafts, Pots & Home Products', nameHi: 'हस्तनिर्मित उत्पाद, मिट्टी के बर्तन व छाते', icon: 'Palette', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Handmade umbrellas, clay pots, candles, tailoring & artisanal home products (No FSSAI needed)' },

  // --- 3. WEDDINGS & CELEBRATIONS (💍) ---
  { id: '17', slug: 'wedding-photography', name: 'Wedding & Pre-Wedding Photography', nameHi: 'वेडिंग व प्री-वेडिंग फोटोग्राफी', icon: 'Camera', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Cinematic 4K films, candid photography, drone shoots & traditional albums' },
  { id: '18', slug: 'bridal-makeup-mehndi', name: 'Bridal Makeup & Organic Mehndi Artists', nameHi: 'दुल्हन मेकअप व ऑर्गेनिक मेहंदी', icon: 'Sparkles', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'HD bridal makeover, reception hair styling, organic henna artists at your venue' },
  { id: '19', slug: 'event-decor-catering', name: 'Birthday, Haldi & Event Decorators', nameHi: 'इवेंट, बर्थडे व हल्दी डेकोरेशन', icon: 'PartyPopper', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Theme balloon setups, stage floral decor, live buffet catering biddings' },

  // --- 4. TUTORS & PERSONAL COACHES (🎓) ---
  { id: '20', slug: 'home-tuition-academics', name: 'Home & Online Academic Tutors (K-12)', nameHi: 'होम ट्यूटर (कक्षा 1-12 गणित, विज्ञान)', icon: 'GraduationCap', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Verified CBSE/ICSE Maths, Physics, Chemistry, Biology & Board tutors with Free Demo' },
  { id: '21', slug: 'music-guitar-piano', name: 'Music, Guitar & Keyboard Teachers', nameHi: 'गिटार, कीबोर्ड व गायन संगीत शिक्षक', icon: 'Music', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Doorstep or 1-on-1 online guitar, keyboard, Hindustani & Carnatic vocal lessons' },
  { id: '22', slug: 'home-yoga-fitness', name: 'Personal Yoga & Fitness Trainers', nameHi: 'पर्सनल योग व फिटनेस ट्रेनर', icon: 'Dumbbell', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Weight loss, therapeutic yoga, strength training & certified trainers at your home' },

  // --- 5. FREELANCERS & DIGITAL GIGS (💻) ---
  { id: '23', slug: 'freelance-design-branding', name: 'Graphic Design, Logos & Branding', nameHi: 'ग्राफिक डिजाइन, लोगो व ब्रांडिंग', icon: 'Palette', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Brand identity, menus, packaging, social media banners & marketing creatives' },
  { id: '24', slug: 'freelance-video-editing', name: 'Video Editing & Reels Production', nameHi: 'वीडियो एडिटिंग व रील्स क्रिएशन', icon: 'Video', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'High-retention editing for YouTube, podcast shorts, Instagram reels & ads' },
  { id: '25', slug: 'freelance-web-ecommerce', name: 'Website & Shopify Developers', nameHi: 'वेबसाइट व ऑनलाइन स्टोर डेवलपमेंट', icon: 'Laptop', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Mobile-responsive business websites, Shopify stores & landing pages' },
  { id: '26', slug: 'tax-gst-bookkeeping', name: 'Local CA, GST & Income Tax Filing', nameHi: 'सीए, जीएसटी व इनकम टैक्स फाइलिंग', icon: 'Calculator', engineType: 'ENGINE_B_QUOTE', basePrice: 0, description: 'Small business bookkeeping, ITR filing, GST returns & financial compliance' },

  // --- 6. KIRANA & DAILY SUBS (🛒) ---
  { id: '27', slug: 'kirana-grocery', name: 'Local Kirana & Supermarket Delivery', nameHi: 'नजदीकी किराना दुकान', icon: 'ShoppingBag', engineType: 'ENGINE_C_COMMERCE', basePrice: 30, description: 'Daily provisions, pulses, rice, spices & groceries delivered in 45 mins' },
  { id: '28', slug: 'daily-subscriptions', name: 'Daily Water (20L Can) & Milk Subscriptions', nameHi: 'दैनिक दूध व 20L पानी कैन', icon: 'CalendarSync', engineType: 'ENGINE_C_SUBSCRIPTION', basePrice: 0, description: 'Automated 6:00 AM – 8:00 AM doorstep delivery of 20L water cans & fresh milk' }
];

interface CategoryGridProps {
  onSelectCategory: (category: any) => void;
  openSosModal: (type: SosModalType) => void;
}

export default function CategoryGrid({ onSelectCategory, openSosModal }: CategoryGridProps) {
  const { lang, t } = useAuth();
  const [categories, setCategories] = useState<any[]>(CANONICAL_SERVICES);
  const [activeEngineFilter, setActiveEngineFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const startVoiceSearch = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('Voice search is supported on Chrome, Edge & Android browsers. Please type your search.');
      return;
    }
    try {
      const recognition = new SpeechRec();
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setSearchQuery(transcript);
        }
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await apiRequest('/categories');
        if (res.success && res.categories && res.categories.length > 0) {
          const seenSlugs = new Set<string>();
          const seenNormalizedNames = new Set<string>();
          const merged: any[] = [];
          for (const c of res.categories) {
            const cleanName = cleanServiceName(c.name);
            const normName = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '');
            const slug = c.slug || normName;
            if (!seenSlugs.has(slug) && !seenNormalizedNames.has(normName)) {
              seenSlugs.add(slug);
              seenNormalizedNames.add(normName);
              merged.push({
                ...c,
                name: cleanName
              });
            }
          }
          // Merge with canonical if some are missing
          for (const can of CANONICAL_SERVICES) {
            const normName = can.name.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!seenSlugs.has(can.slug) && !seenNormalizedNames.has(normName)) {
              seenSlugs.add(can.slug);
              seenNormalizedNames.add(normName);
              merged.push(can);
            }
          }
          if (merged.length >= 10) {
            setCategories(merged);
          }
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    }
    loadCategories();
  }, []);

  // Filter by Engine & Search Query
  const filteredCategories = categories.filter((cat) => {
    // 6-Pillar Tab Filtering
    if (activeEngineFilter === 'HOME') {
      const homeSlugs = [
        'electrician-services', 'plumbing-services', 'ac-appliance-repair', 'painting-services',
        'furniture-interiors', 'vehicle-servicing', 'cleaning-pest-control', 'roadside-puncture',
        'emergency-fuel', 'local-genie', 'goods-auto-booking', 'acting-drivers', 'emergency-pharmacy'
      ];
      if (!homeSlugs.includes(cat.slug)) return false;
    } else if (activeEngineFilter === 'FOOD') {
      const foodSlugs = ['food-delivery', 'home-tiffin-dabba', 'home-bakes-cakes', 'homemade-pickles-snacks'];
      if (!foodSlugs.includes(cat.slug)) return false;
    } else if (activeEngineFilter === 'HOMEMADE') {
      const homemadeSlugs = ['home-tiffin-dabba', 'home-bakes-cakes', 'homemade-pickles-snacks', 'handmade-home-products'];
      if (!homemadeSlugs.includes(cat.slug)) return false;
    } else if (activeEngineFilter === 'WEDDING') {
      const weddingSlugs = ['wedding-photography', 'bridal-makeup-mehndi', 'event-decor-catering'];
      if (!weddingSlugs.includes(cat.slug)) return false;
    } else if (activeEngineFilter === 'TUTORS') {
      const tutorSlugs = ['home-tuition-academics', 'music-guitar-piano', 'home-yoga-fitness'];
      if (!tutorSlugs.includes(cat.slug)) return false;
    } else if (activeEngineFilter === 'FREELANCE') {
      const freelanceSlugs = ['freelance-design-branding', 'freelance-video-editing', 'freelance-web-ecommerce', 'tax-gst-bookkeeping'];
      if (!freelanceSlugs.includes(cat.slug)) return false;
    } else if (activeEngineFilter === 'COMMERCE') {
      const commSlugs = ['kirana-grocery', 'daily-subscriptions'];
      if (!commSlugs.includes(cat.slug)) return false;
    }

    const getCategoryName = (item: any) => {
      const slug = item.slug || '';
      const localized = SERVICE_NAME_TRANSLATIONS[slug];
      if (localized && (localized as any)[lang]) {
        return (localized as any)[lang];
      }
      if (lang === 'hi' && item.nameHi) return item.nameHi;
      return item.name;
    };

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = cat.name?.toLowerCase().includes(q);
      const matchNameHi = cat.nameHi?.toLowerCase().includes(q);
      const localizedTitle = getCategoryName(cat)?.toLowerCase() || '';
      const matchLocalized = localizedTitle.includes(q);
      const matchDesc = cat.description?.toLowerCase().includes(q);
      const matchSlug = cat.slug?.toLowerCase().includes(q);
      if (!matchName && !matchNameHi && !matchLocalized && !matchDesc && !matchSlug) return false;
    }

    return true;
  });

  const getCategoryName = (item: any) => {
    const slug = item.slug || '';
    const localized = SERVICE_NAME_TRANSLATIONS[slug];
    if (localized && (localized as any)[lang]) {
      return (localized as any)[lang];
    }
    if (lang === 'hi' && item.nameHi) return item.nameHi;
    return item.name;
  };

  const getEngineBadge = (cat: any) => {
    const slug = cat.slug || '';
    if (slug.startsWith('home-tiffin')) {
      return { label: t.badgeFreshDabba || '🍱 Fresh Dabba', bg: 'bg-orange-50 text-orange-700 border-orange-200' };
    }
    if (slug.startsWith('home-bakes')) {
      return { label: t.badgeHomeBaker || '🎂 Home Baker', bg: 'bg-pink-50 text-pink-700 border-pink-200' };
    }
    if (slug.startsWith('homemade-')) {
      return { label: t.badgeHomeRecipe || '👵 Home Recipe', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    if (slug === 'handmade-home-products') {
      return { label: t.badgeHandmadeCraft || '🎨 Handmade Craft', bg: 'bg-teal-50 text-teal-700 border-teal-200' };
    }
    if (slug.startsWith('wedding-')) {
      return { label: t.badgePortfolioBids || '📸 Portfolio Bids', bg: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (slug.startsWith('bridal-')) {
      return { label: t.badgeArtistQuotes || '💄 Artist Quotes', bg: 'bg-pink-50 text-pink-700 border-pink-200' };
    }
    if (slug.startsWith('event-')) {
      return { label: t.badgeEventPackage || '🎉 Event Package', bg: 'bg-purple-50 text-purple-700 border-purple-200' };
    }
    if (slug.startsWith('home-tuition')) {
      return { label: t.badgeFreeDemo || '🎓 Free Demo', bg: 'bg-blue-50 text-blue-700 border-blue-200' };
    }
    if (slug.startsWith('music-')) {
      return { label: t.badgeOneOnOne || '🎸 1-on-1 Lessons', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    if (slug.startsWith('home-yoga')) {
      return { label: t.badgePersonalCoach || '🧘 Personal Coach', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    if (slug.startsWith('freelance-') || slug === 'tax-gst-bookkeeping') {
      return { label: t.badgeFreelanceGig || '💻 Freelance Gig', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
    if (cat.engineType === 'ENGINE_A_DISPATCH') {
      return { label: t.badgeOnDemand || '⚡ On-Demand', bg: 'bg-amber-50 text-amber-800 border-amber-200' };
    }
    if (cat.engineType === 'ENGINE_B_QUOTE') {
      return { label: t.badgeCompareQuotes || 'Compare Quotes', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
    if (cat.engineType?.startsWith('ENGINE_C')) {
      return { label: t.badgeCommerceSubs || 'Commerce & Subs', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    return { label: 'Service', bg: 'bg-slate-50 text-slate-700 border-slate-200' };
  };

  const handleCardClick = (cat: any) => {
    if (cat.slug === 'emergency-fuel') {
      openSosModal('fuel');
    } else if (cat.slug === 'roadside-puncture') {
      openSosModal('puncture');
    } else if (cat.slug === 'emergency-pharmacy') {
      openSosModal('pharmacy');
    } else if (cat.slug === 'local-genie' || cat.slug === 'genie-pickup-drop') {
      openSosModal('genie');
    } else if (cat.slug === 'goods-auto-booking' || cat.slug === 'passenger-auto' || cat.slug === 'heavy-commercial-truck') {
      openSosModal('truck');
    } else if (cat.slug === 'acting-drivers') {
      openSosModal('driver');
    } else if (cat.slug === 'electrician-services') {
      openSosModal('electrician');
    } else if (cat.slug === 'plumbing-services') {
      openSosModal('plumber');
    } else {
      onSelectCategory(cat);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header and Filter Controls */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                All {categories.length} Hyperlocal Services
              </h2>
              <span className="text-[10px] font-black uppercase tracking-wider bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                Verified Pros
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Instant on-demand pros, multi-vendor bids, tutors, freelancers & home chefs
            </p>
          </div>

          {/* Search Box with Live Voice Mic */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services or tap mic..."
              className="w-full text-xs pl-9 pr-16 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all placeholder:text-slate-400"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
              <button
                type="button"
                onClick={startVoiceSearch}
                className={`p-1.5 rounded-xl transition-all ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-500/40 ring-2 ring-red-300'
                    : 'text-slate-500 hover:text-orange-600 hover:bg-orange-50'
                }`}
                title={isListening ? 'Listening... Speak now' : 'Voice Search with Mic'}
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 6-Pillar Categorized Engine Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: 'ALL', label: `🌟 All (${categories.length})` },
            { id: 'FOOD', label: '🍔 Restaurants & Food' },
            { id: 'HOME', label: '🛠️ Home & Repair' },
            { id: 'HOMEMADE', label: '🍱 Made From Home' },
            { id: 'WEDDING', label: '💍 Weddings & Events' },
            { id: 'TUTORS', label: '🎓 Tutors & Coaches' },
            { id: 'FREELANCE', label: '💻 Freelancers' },
            { id: 'COMMERCE', label: '🛒 Kirana & Subs' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveEngineFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all ${
                activeEngineFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile-First App Grid: 2-column rich modern cards on mobile */}
      <div className="grid grid-cols-2 sm:hidden gap-2.5">
        {filteredCategories.map((cat, idx) => {
          const IconComponent = iconMap[cat.icon] || Sparkles;
          const badge = getEngineBadge(cat);

          return (
            <div
              key={cat.slug || cat.id || idx}
              onClick={() => handleCardClick(cat)}
              className="bg-white dark:bg-slate-850 rounded-2xl p-3 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-orange-500 flex flex-col justify-between cursor-pointer active:scale-95 transition-all min-h-[125px]"
            >
              <div className="flex items-center justify-between gap-1.5 mb-1.5">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 shadow-xs">
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border truncate max-w-[80px] ${badge.bg}`}>
                  {badge.label}
                </span>
              </div>
              <div className="flex-1 flex items-center">
                <span className="font-black text-xs text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 block">
                  {getCategoryName(cat)}
                </span>
              </div>
              <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-black">
                <span className="text-orange-600 dark:text-orange-400">
                  {cat.basePrice > 0 ? `₹${cat.basePrice}` : 'Free Bids'}
                </span>
                <span className="text-slate-400 text-[10px] flex items-center font-bold">
                  Book →
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tablet & Desktop Grid: 3-5 column rich cards */}
      <div className="hidden sm:grid sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
        {filteredCategories.map((cat, idx) => {
          const IconComponent = iconMap[cat.icon] || Sparkles;
          const badge = getEngineBadge(cat);

          return (
            <div
              key={cat.slug || cat.id || idx}
              onClick={() => handleCardClick(cat)}
              className="group relative bg-white border border-slate-200 hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/10 p-3.5 sm:p-4 rounded-3xl cursor-pointer transition-all duration-200 flex flex-col justify-between active:scale-[0.98]"
            >
              <div>
                {/* Top Badge & Number */}
                <div className="flex items-center justify-between mb-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-orange-50 group-hover:bg-orange-600 text-orange-600 group-hover:text-white flex items-center justify-center transition-all duration-200 shadow-sm">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${badge.bg}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-black text-xs sm:text-sm text-slate-900 group-hover:text-orange-600 transition-colors leading-snug line-clamp-2">
                  {getCategoryName(cat)}
                </h3>

                {/* Description */}
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mt-1">
                  {cat.description}
                </p>
              </div>

              {/* Bottom Action Footer */}
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-black">
                <span className="text-orange-600">
                  {cat.basePrice > 0 ? `₹${cat.basePrice}` : 'Free Bids'}
                </span>
                <span className="inline-flex items-center gap-0.5 text-slate-400 group-hover:text-orange-600 font-bold group-hover:translate-x-0.5 transition-all">
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCategories.length === 0 && (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center">
          <p className="text-sm font-bold text-slate-600">No services match &ldquo;{searchQuery}&rdquo;</p>
          <button
            onClick={() => { setSearchQuery(''); setActiveEngineFilter('ALL'); }}
            className="mt-2 text-xs text-orange-600 font-black hover:underline"
          >
            Clear filters and view all {categories.length} services
          </button>
        </div>
      )}
    </div>
  );
}
