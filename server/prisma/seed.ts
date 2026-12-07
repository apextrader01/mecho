import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import {
  Role,
  EngineType,
  KycStatus,
  DispatchStatus,
  RfqStatus,
  QuoteStatus,
  SubFrequency,
  SubStatus
} from '../src/types';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Hyperlocal Indian Super-App Database...');

  // 1. Clean existing records in correct relation order
  await prisma.review.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.subscriptionDelivery.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.commerceOrder.deleteMany();
  await prisma.product.deleteMany();
  await prisma.vendorQuote.deleteMany();
  await prisma.quotationRequest.deleteMany();
  await prisma.dispatchBooking.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.vendorProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password@123', 10);

  // 2. Core Users
  const admin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      phone: '+919999900000',
      email: 'admin@shortedge.in',
      passwordHash,
      role: Role.ADMIN,
      preferredLang: 'en'
    }
  });

  const customerRahul = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      phone: '+919876543210',
      email: 'rahul.sharma@gmail.com',
      passwordHash,
      role: Role.USER,
      preferredLang: 'hi'
    }
  });

  const customerPriya = await prisma.user.create({
    data: {
      name: 'Priya Iyer',
      phone: '+919888877777',
      email: 'priya.iyer@gmail.com',
      passwordHash,
      role: Role.USER,
      preferredLang: 'en'
    }
  });

  // 3. Service Categories across the 3 Unified Core Engines
  const catFuel = await prisma.serviceCategory.create({
    data: {
      slug: 'emergency-fuel',
      name: 'Emergency Highway Fuel Assist',
      nameHi: 'आपातकालीन पेट्रोल/डीजल डिलीवरी',
      description: '2-5 Litres emergency reach-to-pump fuel runner with safety check',
      icon: 'Fuel',
      engineType: EngineType.ENGINE_A_DISPATCH,
      basePrice: 150.0,
      pricingUnit: 'runner_fee_plus_receipt',
      metadata: JSON.stringify({
        fuelTypes: ['PETROL', 'DIESEL'],
        minLiters: 2,
        maxLiters: 5,
        requiresIdCheck: true,
        requiresReceiptUpload: true,
        dayFee: 150,
        nightFee: 250
      }),
      sortOrder: 1
    }
  });

  const catRoadside = await prisma.serviceCategory.create({
    data: {
      slug: 'roadside-puncture',
      name: '24/7 Roadside & Tyre Puncture',
      nameHi: '24/7 रोडसाइड पंक्चर व टोइंग',
      description: 'Instant mechanic dispatch for puncture, jumpstart & breakdown',
      icon: 'Wrench',
      engineType: EngineType.ENGINE_A_DISPATCH,
      basePrice: 200.0,
      pricingUnit: 'per_visit',
      metadata: JSON.stringify({
        vehicleTypes: ['2-Wheeler', 'Hatchback/Sedan', 'SUV', 'Commercial'],
        services: ['Puncture Repair', 'Battery Jumpstart', 'Emergency Towing', 'Key Lockout']
      }),
      sortOrder: 2
    }
  });

  const catPharmacy = await prisma.serviceCategory.create({
    data: {
      slug: 'emergency-pharmacy',
      name: '24/7 Emergency Pharmacy & Runner',
      nameHi: '24/7 आपातकालीन दवाइयाँ',
      description: 'Prescription medicines delivered in 30 mins from open chemists',
      icon: 'Pill',
      engineType: EngineType.ENGINE_A_DISPATCH,
      basePrice: 60.0,
      pricingUnit: 'delivery_fee_plus_bill',
      metadata: JSON.stringify({
        requiresPrescriptionUpload: true,
        isNightActive: true
      }),
      sortOrder: 3
    }
  });

  const catGenie = await prisma.serviceCategory.create({
    data: {
      slug: 'genie-pickup-drop',
      name: 'Local Genie (Pickup & Drop)',
      nameHi: 'लोकल पार्सल पिकअप व ड्राप',
      description: 'Point-to-point courier for documents, keys, chargers & tiffins',
      icon: 'PackageCheck',
      engineType: EngineType.ENGINE_A_DISPATCH,
      basePrice: 50.0,
      pricingUnit: 'per_km',
      metadata: JSON.stringify({ maxWeightKg: 15, perKmCharge: 12 }),
      sortOrder: 4
    }
  });

  const catGoods = await prisma.serviceCategory.create({
    data: {
      slug: 'goods-auto-booking',
      name: 'Mini-Truck & Goods Auto',
      nameHi: 'छोटा हाथी व लोडिंग ऑटो',
      description: 'Instant booking for Tata Ace, Ape Auto for house-shifting & cargo',
      icon: 'Truck',
      engineType: EngineType.ENGINE_A_DISPATCH,
      basePrice: 350.0,
      pricingUnit: 'per_trip',
      metadata: JSON.stringify({ vehicleTypes: ['Ape Auto (500kg)', 'Tata Ace (750kg)', 'Pickup 8ft (1 Ton)'] }),
      sortOrder: 5
    }
  });

  const catPaint = await prisma.serviceCategory.create({
    data: {
      slug: 'painting-services',
      name: 'House Paint & Wall Textures',
      nameHi: 'घर की पुताई व डिस्टेंपर',
      description: 'Compare itemized quotes for 1BHK/2BHK/Villa painting from top contractors',
      icon: 'Paintbrush',
      engineType: EngineType.ENGINE_B_QUOTE,
      basePrice: 0.0,
      pricingUnit: 'quote_based',
      metadata: JSON.stringify({
        fields: ['sqftArea', 'paintBrand', 'surfaceType', 'roomsCount']
      }),
      sortOrder: 6
    }
  });

  const catFurniture = await prisma.serviceCategory.create({
    data: {
      slug: 'furniture-interiors',
      name: 'Custom Carpentry & Interiors',
      nameHi: 'कस्टम फर्नीचर व बढ़ई कार्य',
      description: 'Modular kitchen, wardrobes, wooden tables crafted by local carpenters',
      icon: 'Armchair',
      engineType: EngineType.ENGINE_B_QUOTE,
      basePrice: 0.0,
      pricingUnit: 'quote_based',
      metadata: JSON.stringify({
        fields: ['woodType', 'dimensions', 'referencePhoto', 'budgetRange']
      }),
      sortOrder: 7
    }
  });

  const catVehicle = await prisma.serviceCategory.create({
    data: {
      slug: 'vehicle-servicing',
      name: 'Car Denting, Painting & Bodywork',
      nameHi: 'गाड़ी डेंटिंग व पेंटिंग मरम्मत',
      description: 'Upload damage photos to get transparent repair estimates from body shops',
      icon: 'Car',
      engineType: EngineType.ENGINE_B_QUOTE,
      basePrice: 0.0,
      pricingUnit: 'quote_based',
      metadata: JSON.stringify({
        fields: ['carModel', 'year', 'panelDamaged', 'insuranceClaim']
      }),
      sortOrder: 8
    }
  });

  const catKirana = await prisma.serviceCategory.create({
    data: {
      slug: 'kirana-grocery',
      name: 'Local Kirana & Supermarket',
      nameHi: 'नजदीकी किराना दुकान',
      description: 'Daily provisions, spices, oils & pulses delivered within 45 mins',
      icon: 'ShoppingBag',
      engineType: EngineType.ENGINE_C_COMMERCE,
      basePrice: 30.0,
      pricingUnit: 'order_catalog',
      metadata: JSON.stringify({ minOrderAmount: 200, freeDeliveryAbove: 500 }),
      sortOrder: 9
    }
  });

  const catSubs = await prisma.serviceCategory.create({
    data: {
      slug: 'daily-subscriptions',
      name: 'Daily Water & Dairy Subscription',
      nameHi: 'दैनिक दूध व 20L पानी की कैन',
      description: 'Automated morning deliveries of fresh milk packets and 20L water jars',
      icon: 'CalendarSync',
      engineType: EngineType.ENGINE_C_SUBSCRIPTION,
      basePrice: 0.0,
      pricingUnit: 'monthly_or_daily',
      metadata: JSON.stringify({
        timeSlots: ['06:00 AM - 08:00 AM', '06:00 PM - 08:00 PM'],
        frequencies: ['DAILY', 'ALTERNATE_DAYS', 'WEEKDAYS_ONLY']
      }),
      sortOrder: 10
    }
  });

  const catDrivers = await prisma.serviceCategory.create({
    data: {
      slug: 'acting-drivers',
      name: 'Acting Drivers on Call',
      nameHi: 'ड्राइवर ऑन कॉल (प्रति घंटा)',
      description: 'Professional drivers for city errands, outstation trips & night returns',
      icon: 'UserCheck',
      engineType: EngineType.ENGINE_C_APPOINTMENT,
      basePrice: 150.0,
      pricingUnit: 'hourly',
      metadata: JSON.stringify({ minHours: 2, overtimeRate: 80 }),
      sortOrder: 11
    }
  });

  // =========================================================================
  // ENGINE A: CITY RIDES (Ola-like Bike, Scooter, Auto, Car)
  // =========================================================================
  const catRides = await prisma.serviceCategory.create({
    data: {
      slug: 'city-rides',
      name: 'City Rides (Bike, Scooter, Auto, Car)',
      nameHi: 'शहरी सवारी (बाइक, स्कूटर, ऑटो, कार)',
      description: 'Instant city rides with zero surge pricing • Verified local drivers • Live OTP & GPS tracking',
      icon: 'Car',
      engineType: EngineType.ENGINE_A_DISPATCH,
      basePrice: 40.0,
      pricingUnit: 'per_km',
      metadata: JSON.stringify({
        rideTypes: ['Bike', 'Scooter', 'Auto', 'Car/Cab'],
        minFare: 40,
        perKmCharge: 12,
        perMinCharge: 2,
        baseFare: 40,
        requiresDropLocation: true,
        surgePricing: false,
        nightMultiplier: 1.25
      }),
      sortOrder: 5
    }
  });

  const catFood = await prisma.serviceCategory.create({
    data: {
      slug: 'food-delivery',
      name: 'Restaurants & Hot Food Delivery',
      nameHi: 'रेस्टोरेंट व गरमा-गरम खाना',
      description: 'Order fresh biryani, dosas, thalis, burgers, rolls & meals with 25-30 min delivery',
      icon: 'UtensilsCrossed',
      engineType: EngineType.ENGINE_C_COMMERCE,
      basePrice: 35.0,
      pricingUnit: 'per_order',
      metadata: JSON.stringify({
        cuisines: ['Biryani & Kebabs', 'South Indian Tiffin', 'North Indian Thali', 'Burgers & Fast Food'],
        avgDeliveryMin: 25
      }),
      sortOrder: 12
    }
  });

  // 4. Multi-Engine Verified Vendors
  // Vendor 1: Sharma Quick Rescue & Highway Fuel Runner
  const vUser1 = await prisma.user.create({
    data: {
      name: 'Ramesh Sharma',
      phone: '+919811122233',
      email: 'sharma.rescue@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'hi'
    }
  });

  const vendorSharma = await prisma.vendorProfile.create({
    data: {
      userId: vUser1.id,
      businessName: 'Sharma 24/7 Roadside & Fuel Express',
      businessType: 'MECHANIC_PUMP',
      categories: 'emergency-fuel,roadside-puncture',
      description: '24/7 Certified Highway Rescue Runner. PESO-compliant metal fuel cans, jumpstart cables, tyre change equipment.',
      address: '100ft Road, Near Sony World Signal, Koramangala, Bangalore',
      city: 'Bangalore',
      latitude: 12.9352,
      longitude: 77.6245,
      serviceRadiusKm: 15.0,
      isOnline: true,
      is24x7Emergency: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.9,
      reviewCount: 148,
      dayRunnerFee: 150.0,
      nightRunnerFee: 250.0,
      perKmCharge: 15.0
    }
  });

  // Vendor 2: Verma Colorcraft & Pro Painters
  const vUser2 = await prisma.user.create({
    data: {
      name: 'Manoj Verma',
      phone: '+919822233344',
      email: 'verma.painters@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'en'
    }
  });

  const vendorVerma = await prisma.vendorProfile.create({
    data: {
      userId: vUser2.id,
      businessName: 'Verma Colorcraft & Pro Painters',
      businessType: 'CONTRACTOR',
      categories: 'painting-services,furniture-interiors',
      description: 'Asian Paints certified applicator. Dust-free automated sanders, laser room measurement, moisture inspection.',
      address: 'CMH Road, Indiranagar, Bangalore',
      city: 'Bangalore',
      latitude: 12.9784,
      longitude: 77.6408,
      serviceRadiusKm: 25.0,
      isOnline: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.8,
      reviewCount: 92
    }
  });

  // Vendor 3: Shree Patel Kirana & Bisleri Water Agency
  const vUser3 = await prisma.user.create({
    data: {
      name: 'Subhash Patel',
      phone: '+919833344455',
      email: 'patel.kirana@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'hi'
    }
  });

  const vendorPatel = await prisma.vendorProfile.create({
    data: {
      userId: vUser3.id,
      businessName: 'Shree Patel Kirana & Bisleri Water Agency',
      businessType: 'GROCERY',
      categories: 'kirana-grocery,daily-subscriptions',
      description: 'Trusted neighborhood kirana delivering fresh dairy, 20L sealed water cans & monthly provisions.',
      address: 'Binnamangala 1st Stage, Indiranagar, Bangalore',
      city: 'Bangalore',
      latitude: 12.9719,
      longitude: 77.6412,
      serviceRadiusKm: 6.0,
      isOnline: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.7,
      reviewCount: 224
    }
  });

  // 5. Products & Catalog for Engine C
  const prodWater = await prisma.product.create({
    data: {
      vendorId: vendorPatel.id,
      categoryId: catSubs.id,
      name: 'Bisleri 20 Litre Mineral Water Can',
      nameHi: 'बिसलेरी 20 लीटर पानी का जार',
      description: 'Factory sealed hygienic 20L mineral water jar delivered to your doorstep.',
      price: 80.0,
      unit: '20L Can',
      imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600&auto=format&fit=crop&q=80',
      inStock: true
    }
  });

  const prodMilk = await prisma.product.create({
    data: {
      vendorId: vendorPatel.id,
      categoryId: catSubs.id,
      name: 'Nandini GoodLife Toned Milk 500ml',
      nameHi: 'नंदिनी टोंड दूध 500 मि.ली.',
      description: 'Pasteurized homogenized milk delivered daily before 7:00 AM.',
      price: 25.0,
      unit: 'packet',
      imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80',
      inStock: true
    }
  });

  await prisma.product.create({
    data: {
      vendorId: vendorPatel.id,
      categoryId: catKirana.id,
      name: 'Aashirvaad Shudh Chakki Atta 5kg',
      nameHi: 'आशीर्वाद चक्की आटा 5 कि.ग्रा.',
      description: '100% pure whole wheat flour.',
      price: 265.0,
      unit: 'packet',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
      inStock: true
    }
  });

  await prisma.product.create({
    data: {
      vendorId: vendorPatel.id,
      categoryId: catKirana.id,
      name: 'Fortune Sunlite Refined Sunflower Oil 1L',
      nameHi: 'फॉर्च्यून रिफाइंड सूरजमुखी तेल 1 ली.',
      description: 'Light and healthy cooking oil enriched with vitamins A & D.',
      price: 135.0,
      unit: 'litre',
      imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80',
      inStock: true
    }
  });

  // =========================================================================
  // CITY RIDE DRIVERS (Ola-like Bike, Scooter, Auto, Car)
  // =========================================================================

  // Ride Driver 1: Bike Rider
  const vUserRideBike = await prisma.user.create({
    data: {
      name: 'Arun Kumar',
      phone: '+919877766655',
      email: 'arun.bikeride@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'hi'
    }
  });

  const vendorRideBike = await prisma.vendorProfile.create({
    data: {
      userId: vUserRideBike.id,
      businessName: 'Arun Quick Bike Ride',
      businessType: 'RIDE_DRIVER',
      categories: 'city-rides,bike-ride',
      description: 'Fastest solo bike ride through traffic. Helmet provided. Zero surge pricing.',
      address: 'Koramangala 4th Block, Bangalore',
      city: 'Bangalore',
      latitude: 12.9348,
      longitude: 77.6255,
      serviceRadiusKm: 12.0,
      isOnline: true,
      is24x7Emergency: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.9,
      reviewCount: 312,
      dayRunnerFee: 40.0,
      nightRunnerFee: 50.0,
      perKmCharge: 10.0
    }
  });

  // Ride Driver 2: Scooter Rider
  const vUserRideScooter = await prisma.user.create({
    data: {
      name: 'Lakshmi Devi',
      phone: '+919888877766',
      email: 'lakshmi.scooter@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'en'
    }
  });

  const vendorRideScooter = await prisma.vendorProfile.create({
    data: {
      userId: vUserRideScooter.id,
      businessName: 'Lakshmi Scooter City Ride',
      businessType: 'RIDE_DRIVER',
      categories: 'city-rides,scooter-ride',
      description: 'Easy city hop with helmet included. Verified woman driver. Safe for solo travelers.',
      address: 'Indiranagar 100 Feet Road, Bangalore',
      city: 'Bangalore',
      latitude: 12.9784,
      longitude: 77.6408,
      serviceRadiusKm: 10.0,
      isOnline: true,
      is24x7Emergency: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.8,
      reviewCount: 245,
      dayRunnerFee: 40.0,
      nightRunnerFee: 50.0,
      perKmCharge: 11.0
    }
  });

  // Ride Driver 3: Auto Driver
  const vUserRideAuto = await prisma.user.create({
    data: {
      name: 'Suresh Gowda',
      phone: '+919899988877',
      email: 'suresh.auto@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'hi'
    }
  });

  const vendorRideAuto = await prisma.vendorProfile.create({
    data: {
      userId: vUserRideAuto.id,
      businessName: 'Suresh Black & Yellow Auto',
      businessType: 'RIDE_DRIVER',
      categories: 'city-rides,auto-ride,passenger-auto',
      description: '3-Wheeler passenger auto • Up to 3 seats • Metered fare • All Bangalore areas.',
      address: 'HSR Layout, Bangalore',
      city: 'Bangalore',
      latitude: 12.9121,
      longitude: 77.6446,
      serviceRadiusKm: 15.0,
      isOnline: true,
      is24x7Emergency: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.7,
      reviewCount: 567,
      dayRunnerFee: 45.0,
      nightRunnerFee: 60.0,
      perKmCharge: 14.0
    }
  });

  // Ride Driver 4: Car / Cab Driver (Ola-like)
  const vUserRideCar = await prisma.user.create({
    data: {
      name: 'Rajesh Menon',
      phone: '+919811122233',
      email: 'rajesh.cab@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'en'
    }
  });

  const vendorRideCar = await prisma.vendorProfile.create({
    data: {
      userId: vUserRideCar.id,
      businessName: 'Rajesh AC Cab Service',
      businessType: 'RIDE_DRIVER',
      categories: 'city-rides,car-ride',
      description: 'AC Hatchback / Sedan • Up to 4 seats • Airport & outstation trips available.',
      address: 'Whitefield, Bangalore',
      city: 'Bangalore',
      latitude: 12.9698,
      longitude: 77.75,
      serviceRadiusKm: 20.0,
      isOnline: true,
      is24x7Emergency: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.8,
      reviewCount: 431,
      dayRunnerFee: 99.0,
      nightRunnerFee: 125.0,
      perKmCharge: 16.0
    }
  });

  // =========================================================================
  // RESTAURANTS & HOT FOOD DELIVERY VENDORS (Zomato / Swiggy Model)
  // =========================================================================
  
  // Restaurant 1: Ambur Star Biryani & Kebabs
  const vUserBiryani = await prisma.user.create({
    data: {
      name: 'Syed Ambur',
      phone: '+919844455566',
      email: 'biryani.star@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'en'
    }
  });

  const vendorBiryani = await prisma.vendorProfile.create({
    data: {
      userId: vUserBiryani.id,
      businessName: 'Ambur Star Biryani & Kebabs',
      businessType: 'RESTAURANT',
      categories: 'food-delivery',
      description: 'Authentic wood-fire dum biryani, juicy kebabs, tandoor starters & parottas',
      address: '100 Feet Road, Indiranagar, Bangalore',
      city: 'Bangalore',
      latitude: 12.9716,
      longitude: 77.6410,
      serviceRadiusKm: 8.0,
      isOnline: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.8,
      reviewCount: 342
    }
  });

  await prisma.product.createMany({
    data: [
      {
        vendorId: vendorBiryani.id,
        categoryId: catFood.id,
        name: 'Hyderabadi Chicken Dum Biryani',
        nameHi: 'हैदराबादी चिकन दम बिरयानी',
        description: 'Slow-cooked aromatic basmati rice with tender spiced chicken pieces, served with mirchi ka salan & raita. (Non-Veg)',
        price: 240.0,
        unit: 'Serves 1-2',
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorBiryani.id,
        categoryId: catFood.id,
        name: 'Paneer Tikka Dum Biryani',
        nameHi: 'पनीर टिक्का दम बिरयानी',
        description: 'Fragrant saffron basmati rice layered with charcoal grilled spiced paneer cubes and caramelized onions. (Pure Veg)',
        price: 210.0,
        unit: 'Serves 1-2',
        imageUrl: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorBiryani.id,
        categoryId: catFood.id,
        name: 'Crispy Chicken 65 Kebab Plate',
        nameHi: 'चिकन 65 कबाब प्लेट',
        description: 'Golden fried boneless chicken tossed with curry leaves, green chillies & spicy masala. (Non-Veg)',
        price: 180.0,
        unit: '8 Pcs',
        imageUrl: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorBiryani.id,
        categoryId: catFood.id,
        name: 'Butter Naan & Paneer Butter Masala Combo',
        nameHi: 'बटर नान व पनीर बटर मसाला कॉम्बो',
        description: '2 fluffy tandoori butter naans paired with rich creamy makhani paneer gravy. (Veg)',
        price: 170.0,
        unit: '1 Combo Meal',
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
        inStock: true
      }
    ]
  });

  // Restaurant 2: Sri Udupi Grand Pure Veg
  const vUserUdupi = await prisma.user.create({
    data: {
      name: 'Shankar Bhat',
      phone: '+919855566677',
      email: 'udupi.grand@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'en'
    }
  });

  const vendorUdupi = await prisma.vendorProfile.create({
    data: {
      userId: vUserUdupi.id,
      businessName: 'Sri Udupi Grand Pure Veg',
      businessType: 'RESTAURANT',
      categories: 'food-delivery',
      description: 'Crispy butter dosas, soft idlis, filter coffee & authentic South Indian meals',
      address: 'CMH Road, Indiranagar, Bangalore',
      city: 'Bangalore',
      latitude: 12.9785,
      longitude: 77.6382,
      serviceRadiusKm: 7.0,
      isOnline: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.7,
      reviewCount: 512
    }
  });

  await prisma.product.createMany({
    data: [
      {
        vendorId: vendorUdupi.id,
        categoryId: catFood.id,
        name: 'Mysore Masala Butter Dosa',
        nameHi: 'मैसूर मसाला बटर डोसा',
        description: 'Crisp golden fermented crepe smeared with spicy red garlic chutney and potato masala, served with 3 chutneys. (Pure Veg)',
        price: 95.0,
        unit: '1 Plate',
        imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorUdupi.id,
        categoryId: catFood.id,
        name: 'Ghee Podi Button Idli & Crispy Vada',
        nameHi: 'घी पोडी इडली व वड़ा कॉम्बो',
        description: 'Mini steamed idlis tossed in pure desi ghee & gun-powder podi, paired with 1 crunchy medu vada. (Pure Veg)',
        price: 85.0,
        unit: 'Combo Plate',
        imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorUdupi.id,
        categoryId: catFood.id,
        name: 'Special South Indian Thali Meals',
        nameHi: 'स्पेशल साउथ इंडियन थाली',
        description: 'Rice, Sambar, Rasam, 2 Sabzi Poriyal, Curd, Appalam, Pickle and Payasam sweet. (Pure Veg)',
        price: 140.0,
        unit: 'Full Thali',
        imageUrl: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorUdupi.id,
        categoryId: catFood.id,
        name: 'Traditional Kumbakonam Degree Coffee',
        nameHi: 'ट्रेडिशनल फ़िल्टर कॉफ़ी',
        description: 'Authentic South Indian chicory-brewed hot frothy filter coffee. (Veg)',
        price: 35.0,
        unit: '1 Cup',
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
        inStock: true
      }
    ]
  });

  // Restaurant 3: The Burger Club & Fries
  const vUserBurger = await prisma.user.create({
    data: {
      name: 'Karan Mehra',
      phone: '+919866677788',
      email: 'burgerclub.local@gmail.com',
      passwordHash,
      role: Role.VENDOR,
      preferredLang: 'en'
    }
  });

  const vendorBurger = await prisma.vendorProfile.create({
    data: {
      userId: vUserBurger.id,
      businessName: 'The Burger Club & Fries',
      businessType: 'RESTAURANT',
      categories: 'food-delivery',
      description: 'Gourmet smashed burgers, loaded peri-peri cheesy fries & thick milkshakes',
      address: '12th Main Road, HAL 2nd Stage, Indiranagar, Bangalore',
      city: 'Bangalore',
      latitude: 12.9698,
      longitude: 77.6355,
      serviceRadiusKm: 8.0,
      isOnline: true,
      kycStatus: KycStatus.APPROVED,
      rating: 4.6,
      reviewCount: 218
    }
  });

  await prisma.product.createMany({
    data: [
      {
        vendorId: vendorBurger.id,
        categoryId: catFood.id,
        name: 'Crispy Crunchy Chicken Burger',
        nameHi: 'क्रिस्पी चिकन बर्गर',
        description: 'Deep fried spiced chicken patty topped with fresh iceberg lettuce, melted cheese & house sauce. (Non-Veg)',
        price: 160.0,
        unit: '1 Burger',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorBurger.id,
        categoryId: catFood.id,
        name: 'Farmhouse Veggie Supreme Burger',
        nameHi: 'वेज सुप्रीम बर्गर',
        description: 'Crispy herb potato & corn patty with cheddar cheese slice, sliced tomatoes & creamy mayo. (Veg)',
        price: 130.0,
        unit: '1 Burger',
        imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80',
        inStock: true
      },
      {
        vendorId: vendorBurger.id,
        categoryId: catFood.id,
        name: 'Peri-Peri Loaded Cheesy Fries',
        nameHi: 'पेरी पेरी चीज़ी फ्राइज़',
        description: 'Crispy golden french fries dusted with spicy peri peri mix and smothered in warm melted cheese. (Veg)',
        price: 99.0,
        unit: 'Large Tub',
        imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80',
        inStock: true
      }
    ]
  });

  // 6. Active Sample Data across Engines
  // Engine A: Emergency Fuel Dispatch In-Progress
  const dispatchFuel = await prisma.dispatchBooking.create({
    data: {
      bookingNumber: 'SOS-2026-1044',
      categoryId: catFuel.id,
      customerId: customerRahul.id,
      vendorId: vendorSharma.id,
      status: DispatchStatus.ON_THE_WAY,
      pickupLatitude: 12.9378,
      pickupLongitude: 77.6288,
      pickupAddress: 'Near Forum Mall Outer Ring Road, Koramangala',
      requestDetails: JSON.stringify({
        fuelType: 'PETROL',
        liters: 3,
        vehicleModel: 'Honda City (KA 01 MJ 4321)',
        notes: 'Car stalled near flyover ramp, hazard lights on'
      }),
      startOtp: '7429',
      endOtp: '1853',
      runnerServiceFee: 150.0,
      actualFuelReceiptAmount: 312.45,
      totalAmount: 462.45,
      idVerified: true,
      acceptedAt: new Date(Date.now() - 1000 * 60 * 15)
    }
  });

  // Engine B: RFQ for House Painting with Received Quotes
  const rfqPainting = await prisma.quotationRequest.create({
    data: {
      rfqNumber: 'RFQ-2026-8821',
      categoryId: catPaint.id,
      customerId: customerPriya.id,
      title: 'Full 2BHK Repainting + Balcony Waterproofing',
      description: 'Need complete interior painting for 1,150 sq.ft. 2BHK apartment. Prefer Asian Paints Royale luxury emulsion.',
      locationLat: 12.9782,
      locationLng: 77.6405,
      locationAddress: 'Flat 302, Green Glen Heights, Indiranagar, Bangalore',
      specifications: JSON.stringify({
        carpetAreaSqft: 1150,
        rooms: '2 Bedrooms, Living Room, Kitchen, 2 Balconies',
        currentWallCondition: 'Minor hairline cracks, needs 2 coats putty + 2 coats primer',
        targetCompletionDays: 7
      }),
      attachments: JSON.stringify([
        '/uploads/sample-wall-1.jpg',
        '/uploads/sample-living-room.jpg'
      ]),
      status: RfqStatus.QUOTES_RECEIVED
    }
  });

  await prisma.vendorQuote.create({
    data: {
      rfqId: rfqPainting.id,
      vendorId: vendorVerma.id,
      materialCost: 18500.0,
      laborCost: 12000.0,
      deliveryCost: 500.0,
      taxes: 1550.0,
      totalAmount: 32550.0,
      estimatedDays: 6,
      proposalDetails: 'Includes Asian Paints Royale Luxury Emulsion (Sheen finish), Birla White Putty, mechanized sanding machine, and complete masking tape furniture protection.'
    }
  });

  // Engine C: Active Water Can Daily Subscription
  const activeSub = await prisma.subscription.create({
    data: {
      subNumber: 'SUB-2026-3301',
      customerId: customerRahul.id,
      vendorId: vendorPatel.id,
      productId: prodWater.id,
      frequency: SubFrequency.DAILY,
      timeSlot: '06:00 AM - 08:00 AM',
      quantityPerDelivery: 1,
      deliveryAddress: 'House 42, 4th Cross, Koramangala 4th Block, Bangalore',
      deliveryLat: 12.9348,
      deliveryLng: 77.6255,
      status: SubStatus.ACTIVE
    }
  });

  // Today's delivery log
  await prisma.subscriptionDelivery.create({
    data: {
      subscriptionId: activeSub.id,
      deliveryDate: new Date(),
      status: 'DELIVERED',
      deliveredAt: new Date(),
      deliveryOtp: '4821',
      proofPhotoUrl: '/uploads/proof-water-delivered.jpg'
    }
  });

  // In-App Chat negotiation on the active dispatch
  await prisma.chatMessage.create({
    data: {
      senderId: vUser1.id,
      receiverId: customerRahul.id,
      dispatchId: dispatchFuel.id,
      message: 'Namaste Rahul ji, I have purchased 3L petrol from the Indian Oil pump. Leaving on my bike now, ETA 10 minutes.'
    }
  });

  await prisma.chatMessage.create({
    data: {
      senderId: customerRahul.id,
      receiverId: vUser1.id,
      dispatchId: dispatchFuel.id,
      message: 'Thank you Ramesh ji! I am parked right before the Koramangala flyover on the service road.'
    }
  });

  console.log('✅ Seed completed successfully:');
  console.log(`   - Users: Admin, 2 Customers, 3 Vendors`);
  console.log(`   - 12 Dynamic Service Categories across 3 Engines (incl. City Rides)`);
  console.log(`   - Sample active Dispatch (Fuel SOS), RFQ + Quote, and Daily Subscription with Chat`);
}

main()
  .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
