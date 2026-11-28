const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding vendor social media portfolio channels...');

  const vendors = await prisma.vendorProfile.findMany();
  console.log(`Found ${vendors.length} vendors in database.`);

  const vendorSocialMap = {
    'Verma': {
      instagramUrl: 'https://instagram.com/verma_colorcraft_official',
      youtubeUrl: 'https://youtube.com/@vermapaintingindia',
      facebookUrl: 'https://facebook.com/vermacolorcraft',
      websiteUrl: 'https://vermacolorcraft.in'
    },
    'Royal': {
      instagramUrl: 'https://instagram.com/royaltouch_decorations',
      youtubeUrl: 'https://youtube.com/@royaltouchevents',
      facebookUrl: 'https://facebook.com/royaltouchdecorblr',
      websiteUrl: 'https://royaltouchdecor.com'
    },
    'Asian': {
      instagramUrl: 'https://instagram.com/asianpaints_certified_blr',
      youtubeUrl: 'https://youtube.com/@asianpaintspros',
      facebookUrl: 'https://facebook.com/asianpaintsblr',
      websiteUrl: 'https://asianpaints.com'
    },
    'Sharma': {
      instagramUrl: 'https://instagram.com/sharma_roadside_247',
      youtubeUrl: 'https://youtube.com/@sharmaautorepair',
      facebookUrl: 'https://facebook.com/sharmaautoassistance',
      websiteUrl: 'https://sharmaassist.in'
    },
    'Indiranagar': {
      instagramUrl: 'https://instagram.com/indiranagar_homestyle_tiffins',
      youtubeUrl: 'https://youtube.com/@indiranagardabba',
      facebookUrl: 'https://facebook.com/indiranagartiffins',
      websiteUrl: 'https://indiranagartiffins.com'
    },
    'Bake': {
      instagramUrl: 'https://instagram.com/sweetcrumb_artisanal_cakes',
      youtubeUrl: 'https://youtube.com/@sweetcrumbbakes',
      facebookUrl: 'https://facebook.com/sweetcrumbbakes',
      websiteUrl: 'https://sweetcrumbbakes.com'
    },
    'Wedding': {
      instagramUrl: 'https://instagram.com/bangalore_candid_weddings',
      youtubeUrl: 'https://youtube.com/@bangaloreweddingfilms',
      facebookUrl: 'https://facebook.com/candidweddingsblr',
      websiteUrl: 'https://bangaloreweddings.in'
    },
    'Tutor': {
      instagramUrl: 'https://instagram.com/zenith_academics_tutors',
      youtubeUrl: 'https://youtube.com/@zenithtutorslive',
      facebookUrl: 'https://facebook.com/zenithtutors',
      websiteUrl: 'https://zenithtutors.org'
    },
    'Freelance': {
      instagramUrl: 'https://instagram.com/pixelforge_creatives',
      youtubeUrl: 'https://youtube.com/@pixelforge_reels',
      facebookUrl: 'https://facebook.com/pixelforgedesign',
      websiteUrl: 'https://pixelforgestudio.io'
    }
  };

  for (const v of vendors) {
    let matched = null;
    for (const [key, socials] of Object.entries(vendorSocialMap)) {
      if (v.businessName.toLowerCase().includes(key.toLowerCase())) {
        matched = socials;
        break;
      }
    }

    // Default fallback social template if no specific brand keyword matches
    const safeBrand = v.businessName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const updateData = matched || {
      instagramUrl: `https://instagram.com/${safeBrand}`,
      youtubeUrl: `https://youtube.com/@${safeBrand}`,
      facebookUrl: `https://facebook.com/${safeBrand}`,
      websiteUrl: `https://${safeBrand.replace(/_/g, '')}.com`
    };

    await prisma.vendorProfile.update({
      where: { id: v.id },
      data: updateData
    });
    console.log(`Updated social channels for ${v.businessName}: IG -> ${updateData.instagramUrl}`);
  }

  console.log('Successfully seeded social channels for all vendors!');
}

main()
  .catch(err => {
    console.error('Error seeding vendor socials:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
