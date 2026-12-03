import { Response } from 'express';
import prisma from '../config/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { generate4DigitOtp } from '../services/otp';
import { calculateDistanceKm } from '../services/haversine';
import { WhatsAppService } from '../services/whatsapp';
import { OrderStatus, SubStatus, SubFrequency, Role, DispatchStatus, EngineType } from '../types';
import { emitRealtimeEvent } from '../lib/socket';
import { getGeoBoundingBox } from '../utils/geo';

// =============================================================================
// 1. PRODUCT CATALOG (Vendor & Customer)
// =============================================================================

export async function getProducts(req: AuthenticatedRequest, res: Response) {
  try {
    const { categorySlug, vendorId, lat, lng, city } = req.query;
    const userLat = lat ? parseFloat(String(lat)) : null;
    const userLng = lng ? parseFloat(String(lng)) : null;
    const userCity = city ? String(city).toLowerCase() : '';

    const where: any = { inStock: true };
    if (vendorId && typeof vendorId === 'string') {
      where.vendorId = vendorId;
    }
    if (categorySlug && typeof categorySlug === 'string') {
      const cat = await prisma.serviceCategory.findUnique({ where: { slug: categorySlug } });
      if (cat) where.categoryId = cat.id;
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        vendor: {
          select: {
            id: true,
            businessName: true,
            rating: true,
            city: true,
            address: true,
            latitude: true,
            longitude: true,
            serviceRadiusKm: true,
            isOnline: true,
            kycStatus: true
          }
        },
        category: { select: { name: true, slug: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const enriched = products.map((p) => {
      const v = p.vendor;
      const distanceKm =
        userLat !== null && userLng !== null && v?.latitude && v?.longitude
          ? parseFloat(calculateDistanceKm(userLat, userLng, v.latitude, v.longitude).toFixed(1))
          : null;
      const cityMatch =
        userCity &&
        v?.city &&
        (v.city.toLowerCase().includes(userCity) ||
          userCity.includes(v.city.toLowerCase()) ||
          (userCity.includes('thiruvananthapuram') && v.city.toLowerCase().includes('trivandrum')) ||
          (userCity.includes('trivandrum') && v.city.toLowerCase().includes('thiruvananthapuram')));
      const isNearby =
        distanceKm !== null
          ? distanceKm <= Math.max(v?.serviceRadiusKm || 15, 35) || Boolean(cityMatch)
          : Boolean(cityMatch);

      return {
        ...p,
        distanceKm,
        isNearby
      };
    });

    if (userLat !== null && userLng !== null) {
      enriched.sort((a, b) => {
        if (a.isNearby !== b.isNearby) return a.isNearby ? -1 : 1;
        if ((a.vendor?.isOnline ?? true) !== (b.vendor?.isOnline ?? true)) {
          return a.vendor?.isOnline ? -1 : 1;
        }
        return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      });
    }

    return res.json({ success: true, products: enriched });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function createProduct(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can add products' });
    }

    const { name, nameHi, description, price, unit, maxOrderQty, categorySlug, imageUrl, inStock } = req.body;
    const file = req.file;

    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.userId }
    });
    if (!vendor) return res.status(404).json({ success: false, error: 'Vendor profile not found' });

    let category = null;
    if (categorySlug) {
      category = await prisma.serviceCategory.findFirst({
        where: {
          OR: [
            { slug: categorySlug },
            { id: categorySlug }
          ]
        }
      });
    }

    if (!category) {
      const vendorCats = (vendor.categories || '').split(',').map((s: string) => s.trim()).filter(Boolean);
      if (vendorCats.length > 0) {
        category = await prisma.serviceCategory.findFirst({
          where: { slug: { in: vendorCats } }
        });
      }
    }

    if (!category) {
      category = await prisma.serviceCategory.findFirst({
        where: {
          OR: [
            { slug: 'kirana-grocery' },
            { engineType: EngineType.ENGINE_C_COMMERCE },
            { engineType: EngineType.ENGINE_A_DISPATCH }
          ]
        }
      });
    }

    if (!category) {
      category = await prisma.serviceCategory.create({
        data: {
          slug: categorySlug || 'store-catalog',
          name: 'Store Catalog & Menu',
          nameHi: 'स्टोर मेनू व उत्पाद',
          description: 'Products and items available for ordering',
          icon: 'ShoppingBag',
          engineType: EngineType.ENGINE_C_COMMERCE,
          basePrice: 0.0,
          metadata: '{}'
        }
      });
    }

    const finalImageUrl = file ? `/uploads/${file.filename}` : (imageUrl || null);
    const parsedStock = inStock !== undefined ? (typeof inStock === 'string' ? inStock === 'true' : Boolean(inStock)) : true;
    const rawMax = maxOrderQty !== undefined && maxOrderQty !== null ? parseInt(String(maxOrderQty).trim(), 10) : NaN;
    const parsedMaxOrderQty = !isNaN(rawMax) && rawMax > 0 ? rawMax : null;

    const product = await prisma.product.create({
      data: {
        vendorId: vendor.id,
        categoryId: category.id,
        name,
        nameHi: nameHi || null,
        description: description || null,
        price: parseFloat(price) || 0,
        unit: unit || 'item',
        maxOrderQty: parsedMaxOrderQty,
        imageUrl: finalImageUrl,
        inStock: parsedStock
      },
      include: {
        category: { select: { id: true, name: true, slug: true } }
      }
    });

    // Automatically ensure vendor's active categories include this product's category slug
    if (category.slug) {
      const currentCats = (vendor.categories || '')
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      if (!currentCats.includes(category.slug)) {
        currentCats.push(category.slug);
        await prisma.vendorProfile.update({
          where: { id: vendor.id },
          data: { categories: currentCats.join(',') }
        });
      }
    }

    return res.status(201).json({ success: true, product });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getVendorProducts(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can access catalog' });
    }

    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.userId }
    });
    if (!vendor) return res.status(404).json({ success: false, error: 'Vendor profile not found' });

    const products = await prisma.product.findMany({
      where: { vendorId: vendor.id },
      include: {
        category: { select: { id: true, name: true, slug: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ success: true, products });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateProduct(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can update products' });
    }

    const { id } = req.params;
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.userId }
    });
    if (!vendor) return res.status(404).json({ success: false, error: 'Vendor profile not found' });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
    if (product.vendorId !== vendor.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to update this product' });
    }

    const { name, nameHi, description, price, unit, maxOrderQty, inStock, categorySlug, imageUrl } = req.body;
    const file = req.file;

    const data: any = {};
    if (name !== undefined) data.name = name;
    if (nameHi !== undefined) data.nameHi = nameHi;
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = parseFloat(price);
    if (unit !== undefined) data.unit = unit;
    if (maxOrderQty !== undefined) {
      const trimmed = String(maxOrderQty).trim();
      if (trimmed === '') {
        data.maxOrderQty = null;
      } else {
        const parsed = parseInt(trimmed, 10);
        data.maxOrderQty = !isNaN(parsed) && parsed > 0 ? parsed : null;
      }
    }
    if (inStock !== undefined) {
      data.inStock = typeof inStock === 'string' ? inStock === 'true' : Boolean(inStock);
    }
    if (file) {
      data.imageUrl = `/uploads/${file.filename}`;
    } else if (imageUrl !== undefined) {
      data.imageUrl = imageUrl;
    }

    if (categorySlug) {
      const cat = await prisma.serviceCategory.findFirst({
        where: {
          OR: [{ slug: categorySlug }, { id: categorySlug }]
        }
      });
      if (cat) data.categoryId = cat.id;
    }

    const updated = await prisma.product.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true, slug: true } }
      }
    });

    return res.json({ success: true, product: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function deleteProduct(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can delete products' });
    }

    const { id } = req.params;
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: req.user.userId }
    });
    if (!vendor) return res.status(404).json({ success: false, error: 'Vendor profile not found' });

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ success: false, error: 'Product not found' });
    if (product.vendorId !== vendor.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to delete this product' });
    }

    await prisma.product.delete({ where: { id } });

    return res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

// =============================================================================
// 1.1 RESTAURANTS & HOT FOOD DELIVERY (Zomato / Swiggy Discovery)
// =============================================================================

export async function getRestaurants(req: AuthenticatedRequest, res: Response) {
  try {
    const { lat, lng, city } = req.query;
    const userLat = lat ? parseFloat(lat as string) : null;
    const userLng = lng ? parseFloat(lng as string) : null;
    const userCity = city ? String(city).toLowerCase() : '';

    const geoBox =
      userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)
        ? getGeoBoundingBox(userLat, userLng, 60)
        : null;

    // Find approved food/restaurant/tiffin/cake vendors within geo bounding box
    const vendors = await prisma.vendorProfile.findMany({
      where: {
        kycStatus: 'APPROVED',
        ...(geoBox
          ? {
              latitude: { gte: geoBox.minLat, lte: geoBox.maxLat },
              longitude: { gte: geoBox.minLng, lte: geoBox.maxLng }
            }
          : {}),
        OR: [
          { categories: { contains: 'food-delivery' } },
          { categories: { contains: 'home-tiffin-dabba' } },
          { categories: { contains: 'home-bakes-cakes' } },
          {
            products: {
              some: {
                inStock: true,
                category: {
                  slug: { in: ['food-delivery', 'home-tiffin-dabba', 'home-bakes-cakes', 'homemade-pickles-snacks'] }
                }
              }
            }
          }
        ]
      },
      include: {
        products: {
          where: { inStock: true },
          include: { category: true }
        },
        user: { select: { phone: true } }
      },
      take: 150
    });

    const restaurants = vendors
      .filter((v) => v.products.length > 0 || v.isOnline)
      .map((v) => {
        let distanceKm = 2.4;
        if (userLat && userLng && v.latitude && v.longitude) {
          distanceKm = parseFloat(calculateDistanceKm(userLat, userLng, v.latitude, v.longitude).toFixed(1));
        }
        const cityMatch =
          userCity &&
          (v.city.toLowerCase().includes(userCity) ||
            userCity.includes(v.city.toLowerCase()) ||
            (userCity.includes('thiruvananthapuram') && v.city.toLowerCase().includes('trivandrum')) ||
            (userCity.includes('trivandrum') && v.city.toLowerCase().includes('thiruvananthapuram')));
        const withinRadius = distanceKm <= Math.max(v.serviceRadiusKm || 15, 35) || Boolean(cityMatch);
        const isOutOfZone = !withinRadius && distanceKm > 50;
        const estTimeMinutes = isOutOfZone ? 30 : Math.max(15, Math.round(15 + distanceKm * 3));

        return {
          id: v.id,
          businessName: v.businessName,
          description: v.description || 'Local kitchen & freshly prepared meals',
          address: v.address,
          city: v.city,
          isOnline: v.isOnline,
          withinRadius,
          rating: v.rating || 4.7,
          reviewCount: v.reviewCount || 150,
          distanceKm,
          isOutOfZone,
          deliveryTime: !v.isOnline
            ? 'Currently Offline'
            : isOutOfZone
            ? `Partner Hub • ${v.city}`
            : `${estTimeMinutes}-${estTimeMinutes + 10} mins`,
          latitude: v.latitude,
          longitude: v.longitude,
          phone: v.user?.phone,
          products: v.products.map((p) => {
            const desc = (p.description || '').toLowerCase();
            const nameLower = p.name.toLowerCase();
            const isNonVeg =
              desc.includes('non-veg') ||
              desc.includes('chicken') ||
              desc.includes('mutton') ||
              desc.includes('kebab') ||
              nameLower.includes('chicken') ||
              nameLower.includes('mutton');
            const isEgg = desc.includes('egg') || nameLower.includes('egg');
            const isVeg = !isNonVeg && !isEgg;

            return {
              id: p.id,
              name: p.name,
              nameHi: p.nameHi,
              description: p.description,
              price: p.price,
              unit: p.unit,
              maxOrderQty: p.maxOrderQty ?? null,
              imageUrl: p.imageUrl,
              isVeg,
              isNonVeg,
              isEgg,
              category: p.category.name
            };
          })
        };
      });

    restaurants.sort((a, b) => {
      if (a.withinRadius !== b.withinRadius) return a.withinRadius ? -1 : 1;
      if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
      return a.distanceKm - b.distanceKm;
    });

    return res.json({ success: true, restaurants });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

// =============================================================================
// 2. COMMERCE ORDERS (Kirana & Store Checkout)
// =============================================================================

export async function createOrder(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const {
      vendorId,
      items, // [{ productId, name, qty, price, total }]
      deliveryAddress,
      deliveryLat,
      deliveryLng,
      paymentMode = 'UPI'
    } = req.body;

    if (!vendorId || !items || !deliveryAddress) {
      return res.status(400).json({
        success: false,
        error: 'vendorId, items, and deliveryAddress are required'
      });
    }

    const itemsList = Array.isArray(items) ? items : (typeof items === 'string' ? JSON.parse(items) : [items]);

    // Enforce vendor per-product maximum order quantity limits
    const orderedIds = itemsList.map((it: any) => it.productId).filter(Boolean);
    if (orderedIds.length > 0) {
      const dbProducts = await prisma.product.findMany({
        where: { id: { in: orderedIds } },
        select: { id: true, name: true, maxOrderQty: true }
      });
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      for (const it of itemsList) {
        const prod = productMap.get(it.productId);
        const qty = Number(it.qty || it.quantity || 1);
        if (prod && prod.maxOrderQty && prod.maxOrderQty > 0 && qty > prod.maxOrderQty) {
          return res.status(400).json({
            success: false,
            error: `Maximum allowed limit for "${prod.name}" is ${prod.maxOrderQty} per order.`
          });
        }
      }
    }

    let computedSubtotal = 0;
    for (const item of itemsList) {
      const itemQty = Number(item.qty || item.quantity || 1);
      const itemPrice = Number(item.price || 0);
      computedSubtotal += (itemPrice * itemQty);
    }

    const finalSubtotal = Number(req.body.subtotal || computedSubtotal || 0);
    const deliveryFee = req.body.deliveryFee !== undefined ? Number(req.body.deliveryFee) : (finalSubtotal > 400 ? 0 : 35.0);
    const finalTotal = Number(req.body.totalAmount || (finalSubtotal + deliveryFee) || 0);
    const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const deliveryOtp = generate4DigitOtp();

    const order = await prisma.commerceOrder.create({
      data: {
        orderNumber,
        customerId: req.user.userId,
        vendorId,
        items: JSON.stringify(itemsList),
        subtotal: finalSubtotal,
        deliveryFee,
        totalAmount: finalTotal,
        deliveryAddress,
        deliveryLat: deliveryLat ? parseFloat(deliveryLat) : 12.9716,
        deliveryLng: deliveryLng ? parseFloat(deliveryLng) : 77.5946,
        status: OrderStatus.PLACED,
        deliveryOtp,
        paymentMode
      },
      include: {
        vendor: { select: { businessName: true, user: { select: { phone: true } } } },
        customer: { select: { name: true, phone: true } }
      }
    });

    // Real-time notification to the restaurant / vendor phone
    emitRealtimeEvent(`vendor:${vendorId}`, 'order:new', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customer.name,
      items: itemsList,
      totalAmount: order.totalAmount,
      deliveryAddress: order.deliveryAddress
    });
    emitRealtimeEvent('vendors:online', 'order:new', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      vendorId,
      totalAmount: order.totalAmount
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: {
        ...order,
        items: JSON.parse(order.items)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status, otp } = req.body;
    const file = req.file;

    const order = await prisma.commerceOrder.findUnique({
      where: { id },
      include: { customer: true, vendor: true }
    });

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

    if (status === OrderStatus.OUT_FOR_DELIVERY) {
      // Send WhatsApp with Delivery OTP
      WhatsAppService.sendAlert({
        toPhone: order.customer.phone,
        templateName: 'ORDER_OUT_FOR_DELIVERY',
        recipientName: order.customer.name,
        parameters: {
          orderNumber: order.orderNumber,
          partnerName: order.vendor.businessName,
          deliveryOtp: order.deliveryOtp
        }
      }).catch(err => console.error('WhatsApp notify error:', err));
    }

    if (status === OrderStatus.DELIVERED) {
      if (order.deliveryOtp !== String(otp).trim()) {
        return res.status(400).json({
          success: false,
          error: 'Invalid 4-digit Delivery OTP. Please ask customer to confirm delivery.'
        });
      }
    }

    const updated = await prisma.commerceOrder.update({
      where: { id },
      data: {
        status,
        proofPhotoUrl: file ? `/uploads/${file.filename}` : order.proofPhotoUrl,
        paymentStatus: status === OrderStatus.DELIVERED ? 'PAID' : order.paymentStatus
      }
    });

    const statusPayload = {
      orderId: updated.id,
      orderNumber: updated.orderNumber,
      status: updated.status
    };
    emitRealtimeEvent(`user:${order.customerId}`, 'order:status_update', statusPayload);
    emitRealtimeEvent(`vendor:${order.vendorId}`, 'order:status_update', statusPayload);

    return res.json({
      success: true,
      order: {
        ...updated,
        items: JSON.parse(updated.items)
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function acceptKitchenOrder(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only restaurant vendors can accept kitchen orders' });
    }

    const { id } = req.params;
    const { prepMinutes = 20 } = req.body;

    const order = await prisma.commerceOrder.findUnique({
      where: { id },
      include: { customer: true, vendor: true }
    });

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
    if (order.vendor.userId !== req.user.userId) {
      return res.status(403).json({ success: false, error: 'Unauthorized to manage this order' });
    }

    const updated = await prisma.commerceOrder.update({
      where: { id },
      data: { status: OrderStatus.PREPARING }
    });

    // Notify customer and vendor in real-time
    const prepPayload = {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: OrderStatus.PREPARING,
      prepMinutes: Number(prepMinutes),
      restaurantName: order.vendor.businessName
    };
    emitRealtimeEvent(`user:${order.customerId}`, 'order:status_update', prepPayload);
    emitRealtimeEvent(`vendor:${order.vendorId}`, 'order:status_update', prepPayload);

    return res.json({
      success: true,
      message: `Kitchen accepted order #${order.orderNumber}. Chef is cooking (${prepMinutes} mins).`,
      order: {
        ...updated,
        items: JSON.parse(updated.items)
      },
      prepMinutes
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getMyOrders(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    let where: any = {};
    if (req.user.role === Role.USER) {
      where.customerId = req.user.userId;
    } else {
      const vendor = await prisma.vendorProfile.findUnique({ where: { userId: req.user.userId } });
      if (vendor) {
        where.vendorId = vendor.id;
      } else {
        where.customerId = req.user.userId;
      }
    }

    const orders = await prisma.commerceOrder.findMany({
      where,
      include: {
        vendor: { select: { id: true, businessName: true, address: true, city: true, user: { select: { phone: true } } } },
        customer: { select: { id: true, name: true, phone: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({
      success: true,
      orders: orders.map(o => ({
        ...o,
        items: JSON.parse(o.items)
      }))
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function dispatchLocalGenieForOrder(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== Role.VENDOR) {
      return res.status(403).json({ success: false, error: 'Only vendors can dispatch delivery runners' });
    }

    const { id } = req.params;
    const { vehicleType = 'bike', notes = '' } = req.body;
    const vType = String(vehicleType || 'bike').toLowerCase();

    const order = await prisma.commerceOrder.findUnique({
      where: { id },
      include: { customer: true, vendor: { include: { user: true } } }
    });

    if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

    const vendor = order.vendor;
    if (vendor.userId !== req.user.userId) {
      return res.status(403).json({ success: false, error: 'You are not the vendor for this order' });
    }

    // Determine category based on vehicle type requested
    // bike, normal_auto, car -> local-genie / genie-pickup-drop
    // goods_auto, auto, tempo, truck -> goods-auto-booking
    const isGoodsVehicle = ['goods_auto', 'auto_goods', 'tempo', 'truck'].includes(vType);
    const targetSlug = isGoodsVehicle ? 'goods-auto-booking' : 'genie-pickup-drop';
    const fallbackSlug = isGoodsVehicle ? 'goods-auto-booking' : 'local-genie';

    let targetCategory = await prisma.serviceCategory.findFirst({
      where: { slug: { in: [targetSlug, fallbackSlug] } }
    });

    if (!targetCategory) {
      targetCategory = await prisma.serviceCategory.findFirst({
        where: { engineType: EngineType.ENGINE_A_DISPATCH }
      });
    }

    if (!targetCategory) {
      return res.status(404).json({ success: false, error: 'Appropriate delivery category not found' });
    }

    // Calculate distance between vendor and customer delivery address
    const distKm = (order.deliveryLat && order.deliveryLng && vendor.latitude && vendor.longitude)
      ? calculateDistanceKm(vendor.latitude, vendor.longitude, order.deliveryLat, order.deliveryLng)
      : 5;

    // Multi-vehicle pricing and capacity calculation
    let vehicleName = '2-Wheeler Bike Courier Runner';
    let capacityKg = 20;
    let runnerFee = 45.0;

    switch (vType) {
      case 'normal_auto':
      case 'rickshaw':
      case 'tuk_tuk':
        vehicleName = 'Normal Passenger Auto (Auto Rickshaw - 70kg / Medium Cargo)';
        capacityKg = 70;
        runnerFee = Math.max(60, Math.round(60 + distKm * 13));
        break;
      case 'car':
        vehicleName = '4-Wheeler Car Boot Delivery (Fragile / Cakes / Rainproof)';
        capacityKg = 100;
        runnerFee = Math.max(120, Math.round(120 + distKm * 15));
        break;
      case 'goods_auto':
      case 'auto':
        vehicleName = '3-Wheeler Goods Auto (Piaggio Ape / Bajaj Maxima - 500kg)';
        capacityKg = 500;
        runnerFee = Math.max(220, Math.round(220 + distKm * 18));
        break;
      case 'tempo':
        vehicleName = 'Mini-Truck / Tempo (Tata Ace / Chhota Hathi - 1 Ton)';
        capacityKg = 1000;
        runnerFee = Math.max(450, Math.round(450 + distKm * 22));
        break;
      case 'truck':
        vehicleName = 'Heavy Commercial Truck (Tata 407 / 14ft Eicher - 3 Ton)';
        capacityKg = 3000;
        runnerFee = Math.max(750, Math.round(750 + distKm * 30));
        break;
      case 'bike':
      default:
        vehicleName = '2-Wheeler Bike Courier Runner (Pickles, Tiffins & Small Parcels)';
        capacityKg = 20;
        runnerFee = Math.max(40, Math.round(40 + distKm * 10));
        break;
    }

    const startOtp = generate4DigitOtp();
    const endOtp = order.deliveryOtp || generate4DigitOtp();
    const prefix = isGoodsVehicle ? 'CARGO' : 'GENIE';
    const bookingNumber = `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const itemsParsed = JSON.parse(order.items || '[]');
    const itemsSummary = itemsParsed.map((i: any) => `${i.qty}x ${i.name}`).join(', ');

    // Create a live dispatch booking in Engine A
    const dispatch = await prisma.dispatchBooking.create({
      data: {
        bookingNumber,
        categoryId: targetCategory.id,
        customerId: order.customerId,
        status: DispatchStatus.REQUESTED,
        pickupLatitude: vendor.latitude,
        pickupLongitude: vendor.longitude,
        pickupAddress: `${vendor.businessName}, ${vendor.address}`,
        dropLatitude: order.deliveryLat,
        dropLongitude: order.deliveryLng,
        dropAddress: order.deliveryAddress,
        requestDetails: JSON.stringify({
          commerceOrderId: order.id,
          orderNumber: order.orderNumber,
          vehicleType: vType,
          vehicleName,
          capacityKg,
          distanceKm: parseFloat(distKm.toFixed(1)),
          pickupShopName: vendor.businessName,
          customerName: order.customer.name,
          vendorPhone: vendor.user?.phone,
          customerPhone: order.customer.phone,
          items: itemsSummary,
          vendorNotes: notes,
          instructions: `Pick up packed parcel (${itemsSummary}) using ${vehicleName} and deliver safely to ${order.deliveryAddress}.`
        }),
        startOtp,
        endOtp,
        runnerServiceFee: runnerFee,
        totalAmount: runnerFee,
        paymentMode: 'PREPAID'
      }
    });

    // Update commerce order status to OUT_FOR_DELIVERY
    await prisma.commerceOrder.update({
      where: { id: order.id },
      data: { status: OrderStatus.OUT_FOR_DELIVERY }
    });

    emitRealtimeEvent(`user:${order.customerId}`, 'order:status_update', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: OrderStatus.OUT_FOR_DELIVERY
    });
    emitRealtimeEvent(`vendor:${order.vendorId}`, 'order:status_update', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: OrderStatus.OUT_FOR_DELIVERY
    });

    // Broadcast instant siren to all online runners/drivers in the city
    emitRealtimeEvent('vendors:online', 'dispatch:new', {
      id: dispatch.id,
      bookingNumber: dispatch.bookingNumber,
      category: targetCategory.slug,
      vehicleType: vType,
      vehicleName,
      pickupAddress: dispatch.pickupAddress,
      dropAddress: dispatch.dropAddress,
      runnerFee: dispatch.runnerServiceFee
    });

    return res.json({
      success: true,
      message: `${vehicleName} dispatched successfully!`,
      dispatchId: dispatch.id,
      bookingNumber: dispatch.bookingNumber,
      vehicleType: vType,
      vehicleName,
      runnerFee,
      startOtp
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

// =============================================================================
// 3. DAILY SUBSCRIPTIONS (Water Cans, Dairy Milk, Tiffin)
// =============================================================================

export async function createSubscription(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const {
      vendorId,
      productId,
      frequency = 'DAILY',
      timeSlot = '06:00 AM - 08:00 AM',
      quantityPerDelivery = 1,
      deliveryAddress,
      deliveryLat,
      deliveryLng,
      startDate
    } = req.body;

    if (!vendorId || !productId || !deliveryAddress) {
      return res.status(400).json({
        success: false,
        error: 'vendorId, productId, and deliveryAddress are required'
      });
    }

    const subNumber = `SUB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const subscription = await prisma.subscription.create({
      data: {
        subNumber,
        customerId: req.user.userId,
        vendorId,
        productId,
        frequency,
        timeSlot,
        quantityPerDelivery: parseInt(quantityPerDelivery) || 1,
        deliveryAddress,
        deliveryLat: deliveryLat ? parseFloat(deliveryLat) : 12.9716,
        deliveryLng: deliveryLng ? parseFloat(deliveryLng) : 77.5946,
        startDate: startDate ? new Date(startDate) : new Date(),
        status: SubStatus.ACTIVE
      },
      include: {
        product: true,
        vendor: { select: { businessName: true, address: true } }
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Daily delivery subscription activated',
      subscription
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function getMySubscriptions(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    let where: any = {};
    if (req.user.role === Role.USER) {
      where.customerId = req.user.userId;
    } else if (req.user.role === Role.VENDOR && req.user.vendorProfileId) {
      where.vendorId = req.user.vendorProfileId;
    }

    const subscriptions = await prisma.subscription.findMany({
      where,
      include: {
        product: true,
        vendor: { select: { businessName: true, address: true } },
        customer: { select: { name: true, phone: true } },
        deliveries: {
          orderBy: { deliveryDate: 'desc' },
          take: 7 // Last 7 delivery logs
        },
        review: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json({ success: true, subscriptions });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function logSubscriptionDelivery(req: AuthenticatedRequest, res: Response) {
  try {
    const { subscriptionId } = req.params;
    const { status = 'DELIVERED', otp } = req.body;
    const file = req.file;

    const delivery = await prisma.subscriptionDelivery.create({
      data: {
        subscriptionId,
        deliveryDate: new Date(),
        status,
        deliveredAt: new Date(),
        deliveryOtp: otp || null,
        proofPhotoUrl: file ? `/uploads/${file.filename}` : null
      }
    });

    return res.status(201).json({ success: true, delivery });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export async function toggleSubscriptionStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body; // "ACTIVE" | "PAUSED" | "CANCELLED"

    const updated = await prisma.subscription.update({
      where: { id },
      data: { status }
    });

    return res.json({ success: true, subscription: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
