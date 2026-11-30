export interface ServiceDefinition {
  id: string;
  name: string;
  emoji: string;
  badge: string;
  engine: 'instant' | 'rfq' | 'commerce';
  description: string;
  typicalFee: string;
}

export const SHORTEDGE_SERVICES: ServiceDefinition[] = [
  // --- 1. HOME & REPAIR (🛠️) ---
  {
    id: 'electrician-services',
    name: 'Electrician & Home Electricals',
    emoji: '⚡',
    badge: 'On-Demand Pro',
    engine: 'instant',
    description: 'Short circuit emergency, MCB tripping, fan installation, switchboard wiring & power diagnostics',
    typicalFee: '₹149 Base'
  },
  {
    id: 'plumbing-services',
    name: 'Plumbing & Water Leak Repair',
    emoji: '🚰',
    badge: 'On-Demand Pro',
    engine: 'instant',
    description: 'Burst pipe repair, leaking taps, water pump motor fixing, sanitary fittings & drain unblocking',
    typicalFee: '₹149 Base'
  },
  {
    id: 'ac-appliance-repair',
    name: 'AC Service, Gas Refill & Appliances',
    emoji: '❄️',
    badge: 'Compare Quotes',
    engine: 'rfq',
    description: 'Split & Window AC foam jet wash, cooling gas top-up, washing machine and refrigerator repairs',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'painting-services',
    name: 'House Paint & Wall Textures',
    emoji: '🎨',
    badge: 'Compare Quotes',
    engine: 'rfq',
    description: 'Itemized bidding for 1BHK, 2BHK, 3BHK villas, interior textures, exterior waterproofing & primer',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'furniture-interiors',
    name: 'Custom Carpentry & Modular Interiors',
    emoji: '🪚',
    badge: 'Compare Quotes',
    engine: 'rfq',
    description: 'Custom wardrobes, modular kitchen installation, bed repair, dining tables, and interior woodcraft',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'vehicle-servicing',
    name: 'Car Denting, Painting & Bodywork',
    emoji: '🚘',
    badge: 'Compare Quotes',
    engine: 'rfq',
    description: 'Upload damage photos to get itemized bids from verified local denting, painting and bodywork garages',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'cleaning-pest-control',
    name: 'Deep House Cleaning & Pest Control',
    emoji: '🧹',
    badge: 'Compare Quotes',
    engine: 'rfq',
    description: 'Bathroom deep disinfection, kitchen degreasing, sofa shampooing & cockroach/termite pest control',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'roadside-puncture',
    name: 'Roadside Assistance & Tyre Puncture',
    emoji: '🔧',
    badge: 'On-Demand Runner',
    engine: 'instant',
    description: 'On-site mobile puncture repair, battery jumpstart, key lockout, and flatbed towing assist',
    typicalFee: '₹200 Inspection'
  },
  {
    id: 'emergency-fuel',
    name: 'Highway Fuel Assist & Delivery',
    emoji: '⛽',
    badge: 'On-Demand Runner',
    engine: 'instant',
    description: 'Deliver 2–5 Litres of Petrol or Diesel directly to stranded vehicles with Jerry can safety check',
    typicalFee: '₹150 + Fuel Cost'
  },
  {
    id: 'local-genie',
    name: 'Local Genie (Delivery Runner & Bike Courier)',
    emoji: '🛵',
    badge: 'Delivery Rider / Runner',
    engine: 'instant',
    description: 'Earn per delivery trip! 2-Wheeler pickup & drop for homemade food, pickles, cakes, crafts, parcels & tiffins',
    typicalFee: '₹40-80 / Trip'
  },
  {
    id: 'goods-auto-booking',
    name: 'Mini-Truck & Goods Loading Auto',
    emoji: '🚚',
    badge: 'Instant Cargo',
    engine: 'instant',
    description: 'Tata Ace (Chota Hathi), Ape Auto 3-Wheeler, and Bolero for house shifting, market loads & cargo',
    typicalFee: '₹350 Base'
  },
  {
    id: 'acting-drivers',
    name: 'Acting Drivers on Call',
    emoji: '🚗',
    badge: 'Hourly Driver',
    engine: 'instant',
    description: 'Professional chauffeur for personal manual/automatic cars for city errands, night returns & outstation',
    typicalFee: '₹150/hr'
  },
  {
    id: 'emergency-pharmacy',
    name: 'Pharmacy & Medicine Delivery',
    emoji: '💊',
    badge: 'Instant Delivery',
    engine: 'instant',
    description: 'Urgent prescription medicines and healthcare first-aid pickup from local verified chemists',
    typicalFee: '₹60 Delivery'
  },

  // --- 2. MADE FROM HOME & CLOUD KITCHEN (🍱) ---
  {
    id: 'home-tiffin-dabba',
    name: 'Daily Home-Cooked Tiffins & Dabbas',
    emoji: '🍱',
    badge: 'Daily Subscription',
    engine: 'commerce',
    description: 'Fresh hygienic home-cooked lunch and dinner dabbas prepared by neighborhood home chefs',
    typicalFee: '₹120 / meal'
  },
  {
    id: 'home-bakes-cakes',
    name: 'Custom Home Bakes & Designer Cakes',
    emoji: '🎂',
    badge: 'Custom Order',
    engine: 'rfq',
    description: 'Artisanal birthday cakes, celebration pastries, sourdough bread & cupcakes from certified home bakers',
    typicalFee: 'Custom Bids'
  },
  {
    id: 'homemade-pickles-snacks',
    name: 'Traditional Homemade Pickles & Podis',
    emoji: '👵',
    badge: 'Artisanal Pantry',
    engine: 'commerce',
    description: 'Authentic small-batch podis, cold-pressed oils, organic ghee & grandmother recipe pickles',
    typicalFee: '₹150 / jar'
  },

  // --- 3. WEDDINGS & CELEBRATIONS (💍) ---
  {
    id: 'wedding-photography',
    name: 'Wedding & Pre-Wedding Photography',
    emoji: '📸',
    badge: 'Portfolio Bids',
    engine: 'rfq',
    description: 'Cinematic 4K films, candid wedding photography, drone shoot packages, and traditional albums',
    typicalFee: 'Custom Packages'
  },
  {
    id: 'bridal-makeup-mehndi',
    name: 'Bridal Makeup & Organic Mehndi Artists',
    emoji: '💄',
    badge: 'Artist Bids',
    engine: 'rfq',
    description: 'HD bridal makeover, reception hair styling, saree draping, and organic henna bridal mehndi',
    typicalFee: 'Custom Packages'
  },
  {
    id: 'event-decor-catering',
    name: 'Birthday, Haldi & Event Decorators',
    emoji: '🎉',
    badge: 'Event Packages',
    engine: 'rfq',
    description: 'Theme balloon setups, stage floral decor, haldi/mehendi backdrops, and live buffet catering',
    typicalFee: 'Custom Quotes'
  },

  // --- 4. TUTORS & PERSONAL COACHES (🎓) ---
  {
    id: 'home-tuition-academics',
    name: 'Home & Online Academic Tutors (K-12)',
    emoji: '🎓',
    badge: 'Free Demo Class',
    engine: 'rfq',
    description: 'Verified CBSE, ICSE & State Board Maths, Physics, Chemistry, Biology & Coding home tutors',
    typicalFee: 'Monthly Quotes'
  },
  {
    id: 'music-guitar-piano',
    name: 'Music, Guitar & Keyboard Teachers',
    emoji: '🎸',
    badge: '1-on-1 Lessons',
    engine: 'rfq',
    description: 'Doorstep or 1-on-1 online acoustic guitar, electric piano, Hindustani & Carnatic vocal lessons',
    typicalFee: 'Per Class / Month'
  },
  {
    id: 'home-yoga-fitness',
    name: 'Personal Yoga & Fitness Trainers',
    emoji: '🧘',
    badge: 'Personal Coach',
    engine: 'rfq',
    description: 'Weight loss, therapeutic yoga, strength training & certified personal trainers at your home',
    typicalFee: 'Monthly Plans'
  },

  // --- 5. FREELANCERS & DIGITAL GIGS (💻) ---
  {
    id: 'freelance-design-branding',
    name: 'Graphic Design, Logos & Branding',
    emoji: '🎨',
    badge: 'Freelance Gig',
    engine: 'rfq',
    description: 'Brand identity, company logos, restaurant menus, product packaging & social media creatives',
    typicalFee: 'Project Quotes'
  },
  {
    id: 'freelance-video-editing',
    name: 'Video Editing & Reels Production',
    emoji: '🎬',
    badge: 'Freelance Gig',
    engine: 'rfq',
    description: 'High-retention editing for YouTube, podcast shorts, TikTok/Instagram reels & promotional ads',
    typicalFee: 'Per Video / Reel'
  },
  {
    id: 'freelance-web-ecommerce',
    name: 'Website & Shopify Developers',
    emoji: '💻',
    badge: 'Freelance Gig',
    engine: 'rfq',
    description: 'Mobile-responsive business websites, Shopify stores, WordPress and custom web development',
    typicalFee: 'Project Quotes'
  },
  {
    id: 'tax-gst-bookkeeping',
    name: 'Local CA, GST & Income Tax Filing',
    emoji: '📊',
    badge: 'Professional Pro',
    engine: 'rfq',
    description: 'Small business bookkeeping, ITR filing, GST returns, company registration & financial compliance',
    typicalFee: 'Filing Fee'
  },

  // --- 6. KIRANA & DAILY SUBS (🛒) ---
  {
    id: 'kirana-grocery',
    name: 'Local Kirana & Supermarket Delivery',
    emoji: '🛒',
    badge: 'Daily Commerce',
    engine: 'commerce',
    description: 'Local neighborhood grocery store orders: pulses, rice, snacks, spices, and household essentials in 45 mins',
    typicalFee: '₹30 Delivery'
  },
  {
    id: 'daily-subscriptions',
    name: 'Daily Water (20L Can) & Milk Subscriptions',
    emoji: '🥛',
    badge: 'Morning Schedule',
    engine: 'commerce',
    description: 'Automated 6:00 AM – 8:00 AM doorstep delivery of 20L mineral water cans and fresh dairy milk',
    typicalFee: 'Scheduled'
  }
];
