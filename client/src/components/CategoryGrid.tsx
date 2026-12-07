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
  ChevronLeft,
  ArrowRight,
  Clock,
  Plus,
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

// Blinkit & Zomato Hero Promotional Banners
const HERO_PROMOS = [
  {
    id: 'blinkit-grocery',
    tag: '⚡ 12-Min Doorstep Delivery',
    title: 'Stock Up on Daily Essentials & Fresh Dairy',
    subtitle: 'Nandini milk, fresh bread, curd, eggs, spices & 20L water cans',
    cta: 'Shop Groceries',
    category: { slug: 'kirana-grocery', engineType: 'ENGINE_C_COMMERCE' },
    bgGradient: 'from-emerald-700 via-emerald-800 to-slate-900',
    accentColor: 'bg-emerald-500',
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80',
    badgeText: 'FREE DELIVERY ABOVE ₹500'
  },
  {
    id: 'zomato-food',
    tag: '🔥 20-30 Min Live Kitchens',
    title: 'Hot Dum Biryani, Cheesy Burgers & Dosas',
    subtitle: 'Order from verified local restaurants & authentic home kitchens',
    cta: 'Order Hot Food',
    category: { slug: 'food-delivery', engineType: 'ENGINE_C_COMMERCE' },
    bgGradient: 'from-orange-600 via-rose-700 to-slate-900',
    accentColor: 'bg-orange-500',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80',
    badgeText: 'UP TO ₹100 OFF WITH WALLET'
  },
  {
    id: 'rapid-sos',
    tag: '🚨 15-Min Breakdown Assist',
    title: 'Highway Fuel Assist & 24/7 Mobile Mechanic',
    subtitle: 'Stranded with empty tank or flat tyre? Instant verified runner dispatch',
    cta: 'Instant SOS',
    sosType: 'fuel' as const,
    bgGradient: 'from-amber-600 via-red-700 to-slate-900',
    accentColor: 'bg-amber-500',
    imageUrl: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?w=800&auto=format&fit=crop&q=80',
    badgeText: '24/7 RAPID REACH'
  },
  {
    id: 'quote-rfq',
    tag: '📋 Compare 3+ Quotes & Save 40%',
    title: 'House Painting, AC Service & Custom Carpentry',
    subtitle: 'Post your requirements and get competitive itemized bids in 1 hour',
    cta: 'Post Free RFQ',
    category: { slug: 'painting-services', engineType: 'ENGINE_B_QUOTE', name: 'House Paint & Wall Textures' },
    bgGradient: 'from-indigo-700 via-purple-800 to-slate-900',
    accentColor: 'bg-indigo-500',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop&q=80',
    badgeText: 'ESCROW PROTECTED'
  }
];

// Blinkit & Zomato Interactive Product Shelves
const FEATURED_SHELVES = [
  {
    title: '🥛 Dairy, Cold Drinks & Everyday Essentials',
    subtitle: 'Delivered in 12 minutes to your doorstep',
    badge: '12 MINS',
    categorySlug: 'kirana-grocery',
    items: [
      {
        name: 'Nandini GoodLife Toned Milk',
        unit: '500ml',
        price: 25,
        mrp: 30,
        imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'daily-subscriptions',
        isVeg: true
      },
      {
        name: 'Bisleri 20L Mineral Water Can',
        unit: '20 Litre',
        price: 80,
        mrp: 95,
        imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'daily-subscriptions',
        isVeg: true
      },
      {
        name: 'Aashirvaad Shudh Chakki Atta',
        unit: '5 kg',
        price: 265,
        mrp: 310,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'kirana-grocery',
        isVeg: true
      },
      {
        name: 'Fortune Refined Sunflower Oil',
        unit: '1 Litre',
        price: 135,
        mrp: 160,
        imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'kirana-grocery',
        isVeg: true
      }
    ]
  },
  {
    title: '🍲 Cravings from Top Local Kitchens',
    subtitle: 'Hot, freshly cooked meals with live GPS tracking',
    badge: '25 MINS',
    categorySlug: 'food-delivery',
    items: [
      {
        name: 'Hyderabadi Chicken Dum Biryani',
        unit: 'Serves 1-2',
        price: 240,
        mrp: 290,
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'food-delivery',
        isNonVeg: true
      },
      {
        name: 'Mysore Masala Butter Dosa',
        unit: '1 Plate',
        price: 95,
        mrp: 120,
        imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'food-delivery',
        isVeg: true
      },
      {
        name: 'Paneer Butter Masala & Naan',
        unit: '1 Meal Box',
        price: 210,
        mrp: 250,
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'food-delivery',
        isVeg: true
      },
      {
        name: 'Crispy Crunchy Chicken Burger',
        unit: '1 Burger',
        price: 160,
        mrp: 195,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80',
        categorySlug: 'food-delivery',
        isNonVeg: true
      }
    ]
  }
];

// Zomato Circular Food Inspiration Icons
const ZOMATO_FOOD_INSPIRATIONS = [
  {
    name: 'Biryani',
    subtitle: 'Dum & Handi',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Crispy Chicken',
    subtitle: 'Broast & Kebab',
    imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Pizza & Burger',
    subtitle: 'Cheesy & Loaded',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Butter Dosa',
    subtitle: 'South Tiffin',
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Chicken Mandi',
    subtitle: 'Arabian Rice',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Paneer Makhani',
    subtitle: 'North Curries',
    imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Malabar Parotta',
    subtitle: 'Flaky & Soft',
    imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Truffle Cake',
    subtitle: 'Desserts & Bakes',
    imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&auto=format&fit=crop&q=80',
    slug: 'home-bakes-cakes'
  },
  {
    name: 'Filter Coffee',
    subtitle: 'Degree Brew',
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=300&auto=format&fit=crop&q=80',
    slug: 'food-delivery'
  },
  {
    name: 'Fresh Dairy',
    subtitle: 'Milk & Curd',
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&auto=format&fit=crop&q=80',
    slug: 'daily-subscriptions'
  }
];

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
  const { lang, t, userCoords } = useAuth();
  const [categories, setCategories] = useState<any[]>(CANONICAL_SERVICES);
  const [countsByCategory, setCountsByCategory] = useState<Record<string, { online: number; total: number; nearestKm: number }>>({});
  const [activeEngineFilter, setActiveEngineFilter] = useState<string>('ALL');
  const [budgetLimit, setBudgetLimit] = useState<number | null>(null);
  const [liveProducts, setLiveProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activePromoIndex, setActivePromoIndex] = useState(0);

  // Auto-rotate Blinkit & Zomato hero promo banner every 4.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePromoIndex(prev => (prev + 1) % HERO_PROMOS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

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

  useEffect(() => {
    async function loadNearbyDiscovery() {
      try {
        const lat = userCoords?.lat || 12.9716;
        const lng = userCoords?.lng || 77.5946;
        const cityParam = userCoords?.city ? `&city=${encodeURIComponent(userCoords.city)}` : '';
        const [discRes, prodRes] = await Promise.all([
          apiRequest(`/vendor/discover?lat=${lat}&lng=${lng}${cityParam}`),
          apiRequest(`/commerce/products?lat=${lat}&lng=${lng}${cityParam}`)
        ]);
        if (discRes.success && discRes.countsByCategory) {
          setCountsByCategory(discRes.countsByCategory);
        }
        if (prodRes.success && Array.isArray(prodRes.products)) {
          setLiveProducts(prodRes.products);
        }
      } catch (err) {
        console.error('Failed to discover nearby vendors/products:', err);
      }
    }
    loadNearbyDiscovery();
  }, [userCoords?.lat, userCoords?.lng, userCoords?.city]);

  const getVendorCount = (slug: string) => {
    if (countsByCategory[slug]) return countsByCategory[slug];
    if (slug === 'local-genie') return countsByCategory['genie-pickup-drop'];
    if (slug === 'genie-pickup-drop') return countsByCategory['local-genie'];
    if (slug === 'passenger-auto' || slug === 'heavy-commercial-truck') {
      return countsByCategory[slug] || countsByCategory['goods-auto-booking'];
    }
    return undefined;
  };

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
    } else if (cat.slug === 'goods-auto-booking') {
      openSosModal('truck');
    } else if (cat.slug === 'passenger-auto') {
      openSosModal('passenger_auto');
    } else if (cat.slug === 'heavy-commercial-truck') {
      openSosModal('heavy_truck');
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
    <div className="space-y-6">
      {/* 1. Blinkit & Zomato Hero Promotional Banner Carousel */}
      <div className="relative rounded-3xl overflow-hidden shadow-lg border border-slate-200/80 bg-slate-900 group">
        {HERO_PROMOS.map((promo, idx) => {
          if (idx !== activePromoIndex) return null;
          return (
            <div
              key={promo.id}
              className={`relative bg-gradient-to-r ${promo.bgGradient} px-11 py-5 sm:px-14 sm:py-7 text-white flex flex-col md:flex-row items-center justify-between gap-5 min-h-[220px] sm:min-h-[240px] animate-in fade-in duration-300`}
            >
              <div className="max-w-xl space-y-2 z-10 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-white/20 backdrop-blur-md text-white border border-white/30">
                  <span>{promo.tag}</span>
                </div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-white leading-tight tracking-tight drop-shadow-sm">
                  {promo.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed max-w-md opacity-95">
                  {promo.subtitle}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                  <button
                    onClick={() => {
                      if (promo.sosType) openSosModal(promo.sosType);
                      else if (promo.category) onSelectCategory(promo.category);
                    }}
                    className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-white dark:bg-white hover:bg-orange-50 dark:hover:bg-orange-50 text-slate-900 dark:text-slate-900 text-xs font-black shadow-md flex items-center gap-2 active:scale-95 transition-all"
                  >
                    <span>{promo.cta}</span>
                    <ArrowRight className="w-4 h-4 text-orange-600" />
                  </button>
                  <span className="text-[10px] font-black tracking-wider text-amber-200 uppercase bg-black/30 px-2.5 py-1 rounded-lg border border-white/10">
                    {promo.badgeText}
                  </span>
                </div>
              </div>

              {/* Banner Visual Thumbnail on Right */}
              <div className="relative shrink-0 w-44 h-36 sm:w-56 sm:h-44 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 hidden sm:block">
                <img
                  src={promo.imageUrl}
                  alt={promo.title}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Prev / Next manual controls */}
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setActivePromoIndex((prev) => (prev - 1 + HERO_PROMOS.length) % HERO_PROMOS.length)}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all z-20"
                title="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setActivePromoIndex((prev) => (prev + 1) % HERO_PROMOS.length)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all z-20"
                title="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}

        {/* Carousel Indicator Dots */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
          {HERO_PROMOS.map((_, i) => (
            <button
              key={i}
              onClick={() => setActivePromoIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === activePromoIndex ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2. Blinkit 3-Card Feature Promo Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          onClick={() => openSosModal('pharmacy')}
          className="bg-gradient-to-br from-teal-50 to-emerald-100/70 dark:from-teal-950/60 dark:to-emerald-950/40 border border-teal-200/90 dark:border-teal-800/70 rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:shadow-md hover:border-teal-400 active:scale-98 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-800 dark:text-teal-300 bg-teal-200/60 dark:bg-teal-900/60 px-2 py-0.5 rounded-full">
              💊 30-Min chemist
            </span>
            <h3 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-tight">
              Pharmacy at your doorstep!
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
              Prescription medicines &amp; healthcare supplies
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-400 pt-1">
              <span>Order Now</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm border border-teal-200 dark:border-teal-800">
            <img
              src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&auto=format&fit=crop&q=80"
              alt="Pharmacy"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>
        </div>

        <div
          onClick={() => onSelectCategory({ slug: 'home-tiffin-dabba', engineType: 'ENGINE_C_SUBSCRIPTION' })}
          className="bg-gradient-to-br from-amber-50 to-orange-100/70 dark:from-amber-950/60 dark:to-orange-950/40 border border-amber-200/90 dark:border-amber-800/70 rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:shadow-md hover:border-amber-400 active:scale-98 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-200/60 dark:bg-amber-900/60 px-2 py-0.5 rounded-full">
              🍱 Fresh Dabbas
            </span>
            <h3 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors leading-tight">
              Pure Home-Cooked Tiffins
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
              Hygienic vegetarian home meals for lunch &amp; dinner
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-400 pt-1">
              <span>Order Dabba</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm border border-amber-200 dark:border-amber-800">
            <img
              src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=200&auto=format&fit=crop&q=80"
              alt="Home Tiffin"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>
        </div>

        <div
          onClick={() => openSosModal('genie')}
          className="bg-gradient-to-br from-sky-50 to-indigo-100/70 dark:from-sky-950/60 dark:to-indigo-950/40 border border-sky-200/90 dark:border-sky-800/70 rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:shadow-md hover:border-sky-400 active:scale-98 transition-all group"
        >
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 dark:text-indigo-300 bg-indigo-200/60 dark:bg-indigo-900/60 px-2 py-0.5 rounded-full">
              📦 Point-to-Point
            </span>
            <h3 className="font-black text-sm text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors leading-tight">
              Local Genie (Pickup &amp; Drop)
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
              Send keys, chargers, documents &amp; lunchboxes
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-400 pt-1">
              <span>Book Courier</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm border border-indigo-200 dark:border-indigo-800">
            <img
              src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200&auto=format&fit=crop&q=80"
              alt="Local Genie"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>
        </div>
      </div>

      {/* 3. Zomato "Inspiration for your first order" Circular Food Inspiration Row */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3 transition-colors">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              Inspiration for your first order
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Explore authentic local dishes cooked fresh to order
            </p>
          </div>
          <button
            onClick={() => onSelectCategory({ slug: 'food-delivery', engineType: 'ENGINE_C_COMMERCE' })}
            className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 flex items-center gap-1"
          >
            <span>See all foods</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Circular Dishes Row with Scroll */}
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pt-1">
          {ZOMATO_FOOD_INSPIRATIONS.map((dish, i) => (
            <div
              key={i}
              onClick={() => onSelectCategory({ slug: dish.slug, engineType: 'ENGINE_C_COMMERCE' })}
              className="flex flex-col items-center shrink-0 cursor-pointer group active:scale-95 transition-all text-center"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden shadow-md border-2 border-slate-100 dark:border-slate-800 group-hover:border-orange-500 group-hover:shadow-orange-500/20 transition-all p-0.5 bg-white dark:bg-slate-800">
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="font-extrabold text-xs text-slate-800 dark:text-slate-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors mt-2 leading-tight">
                {dish.name}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                {dish.subtitle}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Quick Budget Filter Bar (Under ₹100 / ₹500 / ₹1,000 / ₹10,000) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-base">🏷️</span>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white tracking-tight">
              Shop by Budget
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Filter nearby food, dairy, kirana &amp; local essentials by max price
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden">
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
              onClick={() => setBudgetLimit(b.limit)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition-all active:scale-95 ${
                budgetLimit === b.limit
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Budget Picks Grid (When Under ₹100 / ₹500 / ₹1,000 / ₹10,000 is Active) */}
      {budgetLimit !== null && (() => {
        const pool = liveProducts.length > 0
          ? liveProducts
          : FEATURED_SHELVES.flatMap((s) => s.items.map((it) => ({ ...it, category: { slug: it.categorySlug } })));
        const matched = pool.filter((p) => Number(p.price) <= budgetLimit);
        return (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-emerald-200 dark:border-emerald-800/70 shadow-sm space-y-3 transition-colors">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                  🏷️ Top Picks Under ₹{budgetLimit.toLocaleString('en-IN')}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {matched.length} Items
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBudgetLimit(null)}
                className="text-xs font-bold text-slate-500 hover:text-orange-600 shrink-0"
              >
                Reset
              </button>
            </div>

            {matched.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                No products found under ₹{budgetLimit.toLocaleString('en-IN')}. Try choosing a higher budget tier.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {matched.slice(0, 8).map((prod: any, idx: number) => (
                  <div
                    key={prod.id || idx}
                    className="bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-3 flex flex-col justify-between hover:border-emerald-500 transition-all group"
                  >
                    <div>
                      <div className="relative w-full h-28 sm:h-32 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2 flex items-center justify-center">
                        {prod.imageUrl ? (
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <span className="text-3xl">🛍️</span>
                        )}
                        {prod.distanceKm !== undefined && (
                          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-white/95 dark:bg-slate-900/90 text-[9px] font-black text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            {prod.distanceKm} km
                          </div>
                        )}
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-snug">
                        {prod.name}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-semibold block mt-0.5 truncate">
                        {prod.vendor?.businessName ? `🏪 ${prod.vendor.businessName}` : prod.unit}
                      </span>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-1.5">
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                        ₹{prod.price}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectCategory({
                            slug: prod.category?.slug || prod.categorySlug || 'kirana-grocery',
                            engineType: 'ENGINE_C_COMMERCE'
                          })
                        }
                        className="px-2.5 py-1 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white text-[11px] font-black transition-all active:scale-95 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3 stroke-[3]" />
                        <span>ADD</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* 4B. Blinkit Interactive Product Shelves (Dairy & Kitchen Cravings) */}
      {FEATURED_SHELVES.map((shelf, sIdx) => {
        const shelfItems = budgetLimit === null
          ? shelf.items
          : shelf.items.filter((it) => it.price <= budgetLimit);
        if (shelfItems.length === 0) return null;
        return (
        <div key={sIdx} className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {shelf.title}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {shelf.badge}
              </span>
            </div>
            <button
              onClick={() => onSelectCategory({ slug: shelf.categorySlug, engineType: 'ENGINE_C_COMMERCE' })}
              className="text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 flex items-center gap-1 shrink-0"
            >
              <span>see all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Horizontal Product Cards Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {shelfItems.map((item, itemIdx) => (
              <div
                key={itemIdx}
                className="bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-3 flex flex-col justify-between hover:border-orange-500 hover:shadow-lg hover:shadow-orange-500/5 transition-all group"
              >
                <div>
                  {/* Photo Container */}
                  <div className="relative w-full h-28 sm:h-36 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2.5 flex items-center justify-center">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs text-[9px] font-black text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 flex items-center gap-1 z-10">
                      <Clock className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{shelf.badge}</span>
                    </div>
                    {item.isVeg && (
                      <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded bg-white dark:bg-slate-900 flex items-center justify-center border border-emerald-600 z-10">
                        <div className="w-2 h-2 rounded-full bg-emerald-600" />
                      </div>
                    )}
                    {item.isNonVeg && (
                      <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded bg-white dark:bg-slate-900 flex items-center justify-center border border-rose-600 z-10">
                        <div className="w-2 h-2 rounded-full bg-rose-600" />
                      </div>
                    )}
                  </div>

                  <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug">
                    {item.name}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-semibold block mt-0.5">
                    {item.unit}
                  </span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-1.5">
                  <div>
                    <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      ₹{item.price}
                    </div>
                    {item.mrp && item.mrp > item.price && (
                      <div className="text-[10px] text-slate-400 line-through">
                        ₹{item.mrp}
                      </div>
                    )}
                  </div>

                  {/* Blinkit Green Outline ADD Button */}
                  <button
                    type="button"
                    onClick={() => onSelectCategory({ slug: item.categorySlug, engineType: 'ENGINE_C_COMMERCE' })}
                    className="px-3 py-1 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white text-xs font-black transition-all active:scale-95 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                    <span>ADD</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        );
      })}

      {/* 5. Hyperlocal Services Directory */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                All {categories.length} Hyperlocal Services
              </h2>
              <span className="text-[10px] font-black uppercase tracking-wider bg-orange-100 dark:bg-orange-950/70 text-orange-800 dark:text-orange-300 px-2 py-0.5 rounded-full">
                Verified Pros
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Instant on-demand pros, multi-vendor bids, tutors, freelancers &amp; home chefs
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
              className="w-full text-xs pl-9 pr-16 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white dark:focus:bg-slate-800 transition-all placeholder:text-slate-400"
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
                  ? 'bg-slate-900 dark:bg-orange-600 text-white shadow-sm ring-1 ring-slate-900 dark:ring-orange-500'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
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
          const countInfo = getVendorCount(cat.slug);

          return (
            <div
              key={cat.slug || cat.id || idx}
              onClick={() => handleCardClick(cat)}
              className="bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-orange-500 flex flex-col justify-between cursor-pointer active:scale-95 transition-all min-h-[125px]"
            >
              <div className="flex items-center justify-between gap-1.5 mb-1.5">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 shadow-xs">
                  <IconComponent className="w-5 h-5" />
                </div>
                <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border truncate max-w-[80px] ${badge.bg}`}>
                  {badge.label}
                </span>
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <span className="font-black text-xs text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 block">
                  {getCategoryName(cat)}
                </span>
                {countInfo && countInfo.total > 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-extrabold text-emerald-700 dark:text-emerald-400">
                    <span>{countInfo.online > 0 ? '🟢' : '📍'}</span>
                    <span>
                      {countInfo.online > 0 ? `${countInfo.online} Live` : `${countInfo.total} Local`} • {countInfo.nearestKm} km
                    </span>
                  </span>
                )}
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
          const countInfo = getVendorCount(cat.slug);

          return (
            <div
              key={cat.slug || cat.id || idx}
              onClick={() => handleCardClick(cat)}
              className="group relative bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 hover:border-orange-500 hover:shadow-xl hover:shadow-orange-500/10 p-3.5 sm:p-4 rounded-3xl cursor-pointer transition-all duration-200 flex flex-col justify-between active:scale-[0.98]"
            >
              <div>
                {/* Top Badge & Number */}
                <div className="flex items-center justify-between mb-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-orange-50 dark:bg-orange-950/70 group-hover:bg-orange-600 text-orange-600 dark:text-orange-400 group-hover:text-white flex items-center justify-center transition-all duration-200 shadow-sm">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${badge.bg}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-black text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-snug line-clamp-2">
                  {getCategoryName(cat)}
                </h3>

                {/* Description */}
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mt-1">
                  {cat.description}
                </p>

                {countInfo && countInfo.total > 0 && (
                  <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <span>{countInfo.online > 0 ? '🟢' : '📍'}</span>
                    <span>
                      {countInfo.online > 0
                        ? `${countInfo.online} Live Nearby • ${countInfo.nearestKm} km`
                        : `${countInfo.total} Verified in City • ${countInfo.nearestKm} km`}
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Action Footer */}
              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between text-[11px] font-black">
                <span className="text-orange-600 dark:text-orange-400">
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
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">No services match &ldquo;{searchQuery}&rdquo;</p>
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
