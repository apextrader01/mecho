const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const newCategories = [
  // --- 1. MADE FROM HOME & CLOUD KITCHEN ---
  {
    slug: 'home-tiffin-dabba',
    name: 'Daily Home-Cooked Tiffins & Dabbas',
    nameHi: 'घर का बना टिफिन व डब्बा',
    description: 'Pure hygienic vegetarian & home-style meals delivered daily for lunch & dinner',
    icon: 'UtensilsCrossed',
    engineType: 'ENGINE_C_SUBSCRIPTION',
    basePrice: 120.0,
    pricingUnit: 'per_meal',
    metadata: JSON.stringify({ mealTypes: ['North Indian Thali', 'South Indian Meals', 'Jain Satvik'], deliveryTime: 'Lunch (12:30 PM) / Dinner (8:00 PM)' }),
    sortOrder: 16
  },
  {
    slug: 'home-bakes-cakes',
    name: 'Custom Home Bakes & Designer Cakes',
    nameHi: 'होममेड डिजाइनर केक व पेस्ट्री',
    description: 'Fresh artisanal birthday cakes, sourdough & celebration pastries from local home bakers',
    icon: 'Cake',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ flavors: ['Belgian Chocolate', 'Red Velvet', 'Fresh Fruit', 'Sourdough'], leadTime: '24-48 Hours' }),
    sortOrder: 17
  },
  {
    slug: 'homemade-pickles-snacks',
    name: 'Traditional Homemade Pickles & Podis',
    nameHi: 'पारंपरिक घर का बना अचार व पोडी',
    description: 'Authentic small-batch podis, cold-pressed oils, organic ghee & grandmother pickles',
    icon: 'UtensilsCrossed',
    engineType: 'ENGINE_C_COMMERCE',
    basePrice: 150.0,
    pricingUnit: 'per_jar',
    metadata: JSON.stringify({ shelfLife: '6-12 Months', organicCertified: true }),
    sortOrder: 18
  },

  // --- 2. WEDDINGS & CELEBRATIONS ---
  {
    slug: 'wedding-photography',
    name: 'Wedding & Pre-Wedding Photography',
    nameHi: 'वेडिंग व प्री-वेडिंग फोटोग्राफी',
    description: 'Cinematic 4K films, candid photography, drone shoots & traditional albums',
    icon: 'Camera',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ packageTypes: ['Pre-Wedding Shoot', 'Full 2-Day Wedding', 'Candid Only', 'Drone Coverage'] }),
    sortOrder: 19
  },
  {
    slug: 'bridal-makeup-mehndi',
    name: 'Bridal Makeup & Organic Mehndi Artists',
    nameHi: 'दुल्हन मेकअप व ऑर्गेनिक मेहंदी',
    description: 'HD bridal makeover, reception hair styling, organic henna artists at your venue',
    icon: 'Sparkles',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ packages: ['HD Bridal Makeup', 'Airbrush Makeup', 'Traditional Bridal Mehndi', 'Siders Mehndi'] }),
    sortOrder: 20
  },
  {
    slug: 'event-decor-catering',
    name: 'Birthday, Haldi & Event Decorators',
    nameHi: 'इवेंट, बर्थडे व हल्दी डेकोरेशन',
    description: 'Theme balloon setups, stage floral decor, live buffet catering biddings',
    icon: 'PartyPopper',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ eventTypes: ['Birthday Theme', 'Haldi/Mehendi Decor', 'House Warming', 'Corporate Buffet'] }),
    sortOrder: 21
  },

  // --- 3. TUTORS & PERSONAL COACHES ---
  {
    slug: 'home-tuition-academics',
    name: 'Home & Online Academic Tutors (K-12)',
    nameHi: 'होम ट्यूटर (कक्षा 1-12 गणित, विज्ञान)',
    description: 'Verified CBSE/ICSE Maths, Physics, Chemistry, Biology & Board tutors with Free Demo',
    icon: 'GraduationCap',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ boards: ['CBSE', 'ICSE', 'IGCSE', 'State Board'], subjects: ['Maths', 'Physics', 'Chemistry', 'Biology', 'Coding'] }),
    sortOrder: 22
  },
  {
    slug: 'music-guitar-piano',
    name: 'Music, Guitar & Keyboard Teachers',
    nameHi: 'गिटार, कीबोर्ड व गायन संगीत शिक्षक',
    description: 'Doorstep or 1-on-1 online guitar, keyboard, Hindustani & Carnatic vocal lessons',
    icon: 'Music',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ instruments: ['Acoustic Guitar', 'Electric Keyboard/Piano', 'Western Vocals', 'Carnatic/Hindustani'] }),
    sortOrder: 23
  },
  {
    slug: 'home-yoga-fitness',
    name: 'Personal Yoga & Fitness Trainers',
    nameHi: 'पर्सनल योग व फिटनेस ट्रेनर',
    description: 'Weight loss, therapeutic yoga, strength training & certified trainers at your home',
    icon: 'Dumbbell',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ goals: ['Weight Loss & Toning', 'Hatha/Ashtanga Yoga', 'Postpartum Recovery', 'Senior Mobility'] }),
    sortOrder: 24
  },

  // --- 4. FREELANCERS & DIGITAL GIGS ---
  {
    slug: 'freelance-design-branding',
    name: 'Graphic Design, Logos & Branding',
    nameHi: 'ग्राफिक डिजाइन, लोगो व ब्रांडिंग',
    description: 'Brand identity, menus, packaging, social media banners & marketing creatives',
    icon: 'Palette',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ deliverables: ['Logo & Brand Identity', 'Instagram Post Templates', 'Packaging & Labels', 'Brochures & Menus'] }),
    sortOrder: 25
  },
  {
    slug: 'freelance-video-editing',
    name: 'Video Editing & Reels Production',
    nameHi: 'वीडियो एडिटिंग व रील्स क्रिएशन',
    description: 'High-retention editing for YouTube, podcast shorts, Instagram reels & ads',
    icon: 'Video',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ formats: ['Instagram Reels / Shorts', 'YouTube Long-Form (10-15m)', 'Commercial Ad Videos', 'Podcast Multicam'] }),
    sortOrder: 26
  },
  {
    slug: 'freelance-web-ecommerce',
    name: 'Website & Shopify Developers',
    nameHi: 'वेबसाइट व ऑनलाइन स्टोर डेवलपमेंट',
    description: 'Mobile-responsive business websites, Shopify stores & landing pages',
    icon: 'Laptop',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ platforms: ['Shopify Store', 'WordPress / WooCommerce', 'Next.js Custom App', 'Portfolio Website'] }),
    sortOrder: 27
  },
  {
    slug: 'tax-gst-bookkeeping',
    name: 'Local CA, GST & Income Tax Filing',
    nameHi: 'सीए, जीएसटी व इनकम टैक्स फाइलिंग',
    description: 'Small business bookkeeping, ITR filing, GST returns & financial compliance',
    icon: 'Calculator',
    engineType: 'ENGINE_B_QUOTE',
    basePrice: 0.0,
    pricingUnit: 'quote_based',
    metadata: JSON.stringify({ services: ['Individual ITR Filing', 'Company GST Returns', 'Monthly Bookkeeping (Tally/Zoho)', 'Startup Registration'] }),
    sortOrder: 28
  }
];

async function main() {
  console.log('Seeding new categories...');
  for (const cat of newCategories) {
    await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat
    });
    console.log(`Upserted category: ${cat.name} (${cat.slug})`);
  }
  const total = await prisma.serviceCategory.count();
  console.log(`Total categories in DB now: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
