import prisma from '../config/prisma';

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  // Food Delivery (Zomato)
  'Hyderabadi Chicken Dum Biryani': 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80',
  'Paneer Tikka Dum Biryani': 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&auto=format&fit=crop&q=80',
  'Crispy Chicken 65 Kebab Plate': 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=600&auto=format&fit=crop&q=80',
  'Butter Naan & Paneer Butter Masala Combo': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
  'Mysore Masala Butter Dosa': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
  'Ghee Podi Button Idli & Crispy Vada': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
  'Special South Indian Thali Meals': 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600&auto=format&fit=crop&q=80',
  'Traditional Kumbakonam Degree Coffee': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
  'Crispy Crunchy Chicken Burger': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
  'Farmhouse Veggie Supreme Burger': 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80',
  'Peri-Peri Loaded Cheesy Fries': 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=600&auto=format&fit=crop&q=80',

  // Daily Essentials & Subscriptions (Blinkit)
  'Bisleri 20 Litre Mineral Water Can': 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=600&auto=format&fit=crop&q=80',
  'Nandini GoodLife Toned Milk 500ml': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80',
  'Aashirvaad Shudh Chakki Atta 5kg': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
  'Fortune Sunlite Refined Sunflower Oil 1L': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80'
};

async function main() {
  console.log('🖼️ Updating database products with high-resolution food & grocery images...');
  const products = await prisma.product.findMany();

  let updatedCount = 0;
  for (const p of products) {
    const matchedUrl = PRODUCT_IMAGE_MAP[p.name];
    if (matchedUrl && (!p.imageUrl || p.imageUrl.startsWith('/uploads/null'))) {
      await prisma.product.update({
        where: { id: p.id },
        data: { imageUrl: matchedUrl }
      });
      console.log(`✓ Updated [${p.name}] -> ${matchedUrl.slice(0, 45)}...`);
      updatedCount++;
    }
  }

  console.log(`🎉 Successfully populated ${updatedCount} products with high-res images!`);
  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Failed to update product images:', err);
  process.exit(1);
});
