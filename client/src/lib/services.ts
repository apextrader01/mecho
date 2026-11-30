export interface ServiceDefinition {
  id: string;
  name: string;
  emoji: string;
  badge: string;
  engine: 'instant' | 'rfq' | 'commerce';
  pillar: 'sos' | 'repair' | 'food' | 'events' | 'tutors' | 'freelance' | 'commerce';
  description: string;
  typicalFee: string;
}

export const SHORTEDGE_SERVICES: ServiceDefinition[] = [
  // --- 1. RAPID SOS, FLEET & DRIVERS (⚡) ---
  {
    id: 'emergency-fuel',
    name: 'Highway Fuel Assist & Delivery',
    emoji: '⛽',
    badge: '15-Min Rapid SOS',
    engine: 'instant',
    pillar: 'sos',
    description: 'Deliver 2–5 Litres of Petrol or Diesel directly to stranded vehicles with Jerry can safety check',
    typicalFee: '₹150 + Fuel Cost'
  },
  {
    id: 'roadside-puncture',
    name: 'Roadside Assistance & Tyre Puncture',
    emoji: '🔧',
    badge: '15-Min Rapid SOS',
    engine: 'instant',
    pillar: 'sos',
    description: 'On-site mobile puncture repair, battery jumpstart, key lockout, and flatbed towing assist',
    typicalFee: '₹200 Inspection'
  },
  {
    id: 'emergency-pharmacy',
    name: 'Pharmacy & Medicine Delivery',
    emoji: '💊',
    badge: '30-Min Delivery',
    engine: 'instant',
    pillar: 'sos',
    description: 'Urgent prescription medicines and healthcare first-aid pickup from local verified chemists',
    typicalFee: '₹60 Delivery'
  },
  {
    id: 'acting-drivers',
    name: 'Acting Drivers on Call',
    emoji: '🚗',
    badge: 'Hourly Driver',
    engine: 'instant',
    pillar: 'sos',
    description: 'Professional chauffeur for personal manual/automatic cars for city errands, night returns & outstation',
    typicalFee: '₹150/hr'
  },
  {
    id: 'passenger-auto',
    name: 'Passenger Auto Rickshaw on Call',
    emoji: '🛺',
    badge: 'Meter Auto Ride',
    engine: 'instant',
    pillar: 'sos',
    description: 'Local 3-Wheeler passenger auto-rickshaw for instant city transit, meter rides & railway drops',
    typicalFee: 'From ₹30 Base'
  },
  {
    id: 'local-genie',
    name: 'Local Genie (Delivery Runner & Bike Courier)',
    emoji: '🛵',
    badge: 'Delivery Rider / Runner',
    engine: 'instant',
    pillar: 'sos',
    description: 'Earn per delivery trip! 2-Wheeler pickup & drop for homemade food, pickles, cakes, crafts, parcels & tiffins',
    typicalFee: '₹40-80 / Trip'
  },
  {
    id: 'goods-auto-booking',
    name: 'Mini-Truck & Goods Loading Auto (Tata Ace)',
    emoji: '🚚',
    badge: 'Instant Cargo',
    engine: 'instant',
    pillar: 'sos',
    description: 'Tata Ace (Chota Hathi), Ape Auto 3-Wheeler, and Bolero for house shifting, market loads & cargo',
    typicalFee: '₹350 Base'
  },
  {
    id: 'heavy-commercial-truck',
    name: 'Heavy Commercial Truck (Tata 407 / 14ft)',
    emoji: '🚛',
    badge: 'Heavy Haulage',
    engine: 'instant',
    pillar: 'sos',
    description: 'Structural steel bundles, bulk industrial cargo, timber, scaffolding & 1-3 Ton wholesale loads',
    typicalFee: 'From ₹750 Base'
  },

  // --- 2. HOME & REPAIR (🛠️) ---
  {
    id: 'electrician-services',
    name: 'Electrician & Home Electricals',
    emoji: '⚡',
    badge: 'On-Demand Pro',
    engine: 'instant',
    pillar: 'repair',
    description: 'Short circuit emergency, MCB tripping, fan installation, switchboard wiring & power diagnostics',
    typicalFee: '₹149 Base'
  },
  {
    id: 'plumbing-services',
    name: 'Plumbing & Water Leak Repair',
    emoji: '🚰',
    badge: 'On-Demand Pro',
    engine: 'instant',
    pillar: 'repair',
    description: 'Burst pipe repair, leaking taps, water pump motor fixing, sanitary fittings & drain unblocking',
    typicalFee: '₹149 Base'
  },
  {
    id: 'ac-appliance-repair',
    name: 'AC Service, Gas Refill & Appliances',
    emoji: '❄️',
    badge: 'Compare Quotes',
    engine: 'rfq',
    pillar: 'repair',
    description: 'Split & Window AC foam jet wash, cooling gas top-up, washing machine and refrigerator repairs',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'painting-services',
    name: 'House Paint & Wall Textures',
    emoji: '🎨',
    badge: 'Compare Quotes',
    engine: 'rfq',
    pillar: 'repair',
    description: 'Itemized bidding for 1BHK, 2BHK, 3BHK villas, interior textures, exterior waterproofing & primer',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'furniture-interiors',
    name: 'Custom Carpentry & Modular Interiors',
    emoji: '🪚',
    badge: 'Compare Quotes',
    engine: 'rfq',
    pillar: 'repair',
    description: 'Custom wardrobes, modular kitchen installation, bed repair, dining tables, and interior woodcraft',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'vehicle-servicing',
    name: 'Car Denting, Painting & Bodywork',
    emoji: '🚘',
    badge: 'Compare Quotes',
    engine: 'rfq',
    pillar: 'repair',
    description: 'Upload damage photos to get itemized bids from verified local denting, painting and bodywork garages',
    typicalFee: 'Free Quotes'
  },
  {
    id: 'cleaning-pest-control',
    name: 'Deep House Cleaning & Pest Control',
    emoji: '🧹',
    badge: 'Compare Quotes',
    engine: 'rfq',
    pillar: 'repair',
    description: 'Bathroom deep disinfection, kitchen degreasing, sofa shampooing & cockroach/termite pest control',
    typicalFee: 'Free Quotes'
  },

  // --- 3. RESTAURANTS & FOOD (🍔) ---
  {
    id: 'food-delivery',
    name: 'Restaurants & Hot Food Delivery',
    emoji: '🍔',
    badge: 'Restaurant / Kitchen',
    engine: 'commerce',
    pillar: 'food',
    description: 'Local dine-in restaurants, cafes, cloud kitchens & biryani outlets with 25-30 min delivery',
    typicalFee: '₹35 Delivery'
  },
  {
    id: 'home-tiffin-dabba',
    name: 'Daily Home-Cooked Tiffins & Dabbas',
    emoji: '🍱',
    badge: 'Daily Subscription',
    engine: 'commerce',
    pillar: 'food',
    description: 'Fresh hygienic home-cooked lunch and dinner dabbas prepared by neighborhood home chefs',
    typicalFee: '₹120 / meal'
  },
  {
    id: 'home-bakes-cakes',
    name: 'Custom Home Bakes & Designer Cakes',
    emoji: '🎂',
    badge: 'Custom Order',
    engine: 'rfq',
    pillar: 'food',
    description: 'Artisanal birthday cakes, celebration pastries, sourdough bread & cupcakes from certified home bakers',
    typicalFee: 'Custom Bids'
  },
  {
    id: 'homemade-pickles-snacks',
    name: 'Traditional Homemade Pickles & Podis',
    emoji: '👵',
    badge: 'Artisanal Pantry',
    engine: 'commerce',
    pillar: 'food',
    description: 'Authentic small-batch podis, cold-pressed oils, organic ghee & grandmother recipe pickles',
    typicalFee: '₹150 / jar'
  },
  {
    id: 'handmade-home-products',
    name: 'Handmade Crafts, Pots & Home Products',
    emoji: '🏺',
    badge: 'Artisanal Studio',
    engine: 'rfq',
    pillar: 'food',
    description: 'Handmade umbrellas, clay pots, terracotta, candles, tailoring & artisanal home products (No FSSAI needed)',
    typicalFee: 'Custom Bids'
  },

  // --- 4. WEDDINGS & CELEBRATIONS (💍) ---
  {
    id: 'wedding-photography',
    name: 'Wedding & Pre-Wedding Photography',
    emoji: '📸',
    badge: 'Portfolio Bids',
    engine: 'rfq',
    pillar: 'events',
    description: 'Cinematic 4K films, candid wedding photography, drone shoot packages, and traditional albums',
    typicalFee: 'Custom Packages'
  },
  {
    id: 'bridal-makeup-mehndi',
    name: 'Bridal Makeup & Organic Mehndi Artists',
    emoji: '💄',
    badge: 'Artist Bids',
    engine: 'rfq',
    pillar: 'events',
    description: 'HD bridal makeover, reception hair styling, saree draping, and organic henna bridal mehndi',
    typicalFee: 'Custom Packages'
  },
  {
    id: 'event-decor-catering',
    name: 'Birthday, Haldi & Event Decorators',
    emoji: '🎉',
    badge: 'Event Packages',
    engine: 'rfq',
    pillar: 'events',
    description: 'Theme balloon setups, stage floral decor, haldi/mehendi backdrops, and live buffet catering',
    typicalFee: 'Custom Quotes'
  },

  // --- 5. TUTORS & COACHES (🎓) ---
  {
    id: 'home-tuition-academics',
    name: 'Home & Online Academic Tutors (K-12)',
    emoji: '🎓',
    badge: 'Free Demo Class',
    engine: 'rfq',
    pillar: 'tutors',
    description: 'Verified CBSE, ICSE & State Board Maths, Physics, Chemistry, Biology & Coding home tutors',
    typicalFee: 'Monthly Quotes'
  },
  {
    id: 'music-guitar-piano',
    name: 'Music, Guitar & Keyboard Teachers',
    emoji: '🎸',
    badge: '1-on-1 Lessons',
    engine: 'rfq',
    pillar: 'tutors',
    description: 'Doorstep or 1-on-1 online acoustic guitar, electric piano, Hindustani & Carnatic vocal lessons',
    typicalFee: 'Per Class / Month'
  },
  {
    id: 'home-yoga-fitness',
    name: 'Personal Yoga & Fitness Trainers',
    emoji: '🧘',
    badge: 'Personal Coach',
    engine: 'rfq',
    pillar: 'tutors',
    description: 'Weight loss, therapeutic yoga, strength training & certified personal trainers at your home',
    typicalFee: 'Monthly Plans'
  },

  // --- 6. FREELANCERS & DIGITAL GIGS (💻) ---
  {
    id: 'freelance-design-branding',
    name: 'Graphic Design, Logos & Branding',
    emoji: '🎨',
    badge: 'Freelance Gig',
    engine: 'rfq',
    pillar: 'freelance',
    description: 'Brand identity, company logos, restaurant menus, product packaging & social media creatives',
    typicalFee: 'Project Quotes'
  },
  {
    id: 'freelance-video-editing',
    name: 'Video Editing & Reels Production',
    emoji: '🎬',
    badge: 'Freelance Gig',
    engine: 'rfq',
    pillar: 'freelance',
    description: 'High-retention editing for YouTube, podcast shorts, TikTok/Instagram reels & promotional ads',
    typicalFee: 'Per Video / Reel'
  },
  {
    id: 'freelance-web-ecommerce',
    name: 'Website & Shopify Developers',
    emoji: '💻',
    badge: 'Freelance Gig',
    engine: 'rfq',
    pillar: 'freelance',
    description: 'Mobile-responsive business websites, Shopify stores, WordPress and custom web development',
    typicalFee: 'Project Quotes'
  },
  {
    id: 'tax-gst-bookkeeping',
    name: 'Local CA, GST & Income Tax Filing',
    emoji: '📊',
    badge: 'Professional Pro',
    engine: 'rfq',
    pillar: 'freelance',
    description: 'Small business bookkeeping, ITR filing, GST returns, company registration & financial compliance',
    typicalFee: 'Filing Fee'
  },

  // --- 7. KIRANA & DAILY SUBSCRIPTIONS (🛒) ---
  {
    id: 'kirana-grocery',
    name: 'Local Kirana & Supermarket Delivery',
    emoji: '🛒',
    badge: 'Daily Commerce',
    engine: 'commerce',
    pillar: 'commerce',
    description: 'Local neighborhood grocery store orders: pulses, rice, snacks, spices, and household essentials in 45 mins',
    typicalFee: '₹30 Delivery'
  },
  {
    id: 'daily-subscriptions',
    name: 'Daily Water (20L Can) & Milk Subscriptions',
    emoji: '🥛',
    badge: 'Morning Schedule',
    engine: 'commerce',
    pillar: 'commerce',
    description: 'Automated 6:00 AM – 8:00 AM doorstep delivery of 20L mineral water cans and fresh dairy milk',
    typicalFee: 'Scheduled'
  }
];
