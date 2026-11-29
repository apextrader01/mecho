export interface KycDocRequirement {
  key: string;
  label: string;
  hint: string;
  required: boolean;
  needsNumber?: boolean;
  numberPlaceholder?: string;
}

export interface KycDocEntry {
  key: string;
  label: string;
  docNumber?: string;
  fileUrl?: string;
  fileName?: string;
}

export const VENDOR_SPECIALTY_OPTIONS = [
  { key: 'HOME_CRAFTS', label: 'Handmade Crafts & Home Products (Umbrellas, Pots, Tailoring, Decor)' },
  { key: 'HOME_FOOD', label: 'Home Kitchen & Food (Tiffins, Cakes, Pickles)' },
  { key: 'HOME_REPAIR', label: 'Home & Repair (Electrician, Plumber, Carpenter, Painting, AC, Car)' },
  { key: 'DRIVERS_RUNNERS', label: 'Drivers, Roadside & Courier Runners' },
  { key: 'PHARMACY', label: 'Pharmacy & Healthcare' },
  { key: 'KIRANA_SUBS', label: 'Kirana Store, Water Cans & Milk Subscriptions' },
  { key: 'WEDDINGS', label: 'Weddings & Events (Photography, Makeup, Decor)' },
  { key: 'TUTORS', label: 'Tutors & Coaches (Academic, Music, Yoga)' },
  { key: 'FREELANCERS', label: 'Freelancers (Design, Video, Web, CA/GST)' }
];

export function detectSpecialtyKey(categoriesStr: string = '', businessType: string = ''): string {
  const text = `${categoriesStr} ${businessType}`.toLowerCase();
  if (text.includes('craft') || text.includes('pot') || text.includes('umbrella') || text.includes('handmade-product')) {
    return 'HOME_CRAFTS';
  }
  if (text.includes('tiffin') || text.includes('bake') || text.includes('cake') || text.includes('pickle') || text.includes('food')) {
    return 'HOME_FOOD';
  }
  if (text.includes('pharmacy') || text.includes('chemist') || text.includes('medicine')) {
    return 'PHARMACY';
  }
  if (text.includes('driver') || text.includes('fuel') || text.includes('roadside') || text.includes('puncture') || text.includes('genie') || text.includes('truck')) {
    return 'DRIVERS_RUNNERS';
  }
  if (text.includes('kirana') || text.includes('grocery') || text.includes('water') || text.includes('milk') || text.includes('subscription')) {
    return 'KIRANA_SUBS';
  }
  if (text.includes('wedding') || text.includes('bridal') || text.includes('makeup') || text.includes('mehndi') || text.includes('event')) {
    return 'WEDDINGS';
  }
  if (text.includes('tuition') || text.includes('tutor') || text.includes('music') || text.includes('yoga') || text.includes('fitness')) {
    return 'TUTORS';
  }
  if (text.includes('freelance') || text.includes('design') || text.includes('video') || text.includes('web') || text.includes('tax') || text.includes('gst')) {
    return 'FREELANCERS';
  }
  return 'HOME_REPAIR';
}

export function getRequirementsForSpecialty(specialtyKey: string): KycDocRequirement[] {
  const universal: KycDocRequirement[] = [
    {
      key: 'govt_id',
      label: 'Government ID Proof (Aadhaar / PAN / Voter ID)',
      hint: 'Mandatory for all partners to prevent fake profiles',
      required: true,
      needsNumber: true,
      numberPlaceholder: 'Enter Aadhaar / PAN / ID Number'
    },
    {
      key: 'workspace_selfie',
      label: 'Live Shop / Workspace / Maker Selfie Photo',
      hint: 'Photo at your shop, home studio, or service setup',
      required: true
    }
  ];

  const specificMap: Record<string, KycDocRequirement[]> = {
    HOME_CRAFTS: [
      {
        key: 'making_process',
        label: 'Workshop & Finished Product Photos (Pots, Umbrellas, Crafts)',
        hint: 'NO FSSAI needed for non-food items — upload photo of your handmade items',
        required: true
      },
      {
        key: 'udyam_artisan',
        label: 'Udyam (MSME) / Artisan Card (Optional)',
        hint: 'Optional — gives priority Verified Maker badge',
        required: false,
        needsNumber: true,
        numberPlaceholder: 'Optional Udyam / Artisan Number'
      }
    ],
    HOME_FOOD: [
      {
        key: 'fssai_cert',
        label: 'FSSAI Basic Registration Certificate',
        hint: 'Mandatory in India for home kitchens, bakers & tiffin makers',
        required: true,
        needsNumber: true,
        numberPlaceholder: '14-digit FSSAI Registration Number'
      },
      {
        key: 'kitchen_hygiene',
        label: 'Clean Kitchen / Baking Setup Photo',
        hint: 'Shows hygienic food preparation area',
        required: true
      }
    ],
    HOME_REPAIR: [
      {
        key: 'trade_license',
        label: 'Trade / Skill Certificate or Shop License',
        hint: 'ITI / Skill India certificate, brand ID, or Gumasta license',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'Certificate / Trade License Number'
      },
      {
        key: 'police_verification',
        label: 'Police Verification Certificate (Recommended)',
        hint: 'Required for entering customer homes safely',
        required: false
      }
    ],
    DRIVERS_RUNNERS: [
      {
        key: 'driving_license',
        label: 'Valid Driving License (DL)',
        hint: 'Mandatory for drivers, couriers, fuel & roadside runners',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'Driving License Number'
      },
      {
        key: 'vehicle_rc',
        label: 'Vehicle RC & Active Insurance',
        hint: 'Required if operating 2-wheeler, car, or mini-truck',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'Vehicle Registration Number (e.g. KA01AB1234)'
      }
    ],
    PHARMACY: [
      {
        key: 'drug_license',
        label: 'Retail Drug License (Form 20 / 21)',
        hint: 'Legally mandatory for selling & delivering medicines',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'Drug License Number'
      },
      {
        key: 'pharmacist_reg',
        label: 'Registered Pharmacist Certificate',
        hint: 'State Pharmacy Council registration',
        required: true
      }
    ],
    KIRANA_SUBS: [
      {
        key: 'shop_gst',
        label: 'Shop & Establishment License / GSTIN',
        hint: 'Store registration or GST certificate',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'GSTIN or Shop License Number'
      },
      {
        key: 'fssai_bis',
        label: 'FSSAI / BIS (ISI) Certificate',
        hint: 'Required for groceries, dairy milk & 20L drinking water cans',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'FSSAI / BIS License Number'
      }
    ],
    WEDDINGS: [
      {
        key: 'portfolio_proof',
        label: 'Original Work Sample / Portfolio Photo',
        hint: 'Upload 1 sample photo of past wedding/makeup/decor work',
        required: true
      },
      {
        key: 'studio_reg',
        label: 'Studio / Business Registration (Optional)',
        hint: 'Optional for solo artists; recommended for event companies',
        required: false,
        needsNumber: true,
        numberPlaceholder: 'Optional GST / Studio Reg No.'
      }
    ],
    TUTORS: [
      {
        key: 'qualification_cert',
        label: 'Degree / Coaching / Yoga / Music Certificate',
        hint: 'Highest educational degree or certified training credential',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'Degree / Certificate Roll or Reg No.'
      },
      {
        key: 'police_verification',
        label: 'Police Verification (For Home Visits)',
        hint: 'Recommended for in-person home tuition',
        required: false
      }
    ],
    FREELANCERS: [
      {
        key: 'pan_card',
        label: 'PAN Card & Professional Credential (or ICAI COP for CA)',
        hint: 'For CA/Tax pros, enter ICAI Membership / GST Practitioner ID',
        required: true,
        needsNumber: true,
        numberPlaceholder: 'PAN or ICAI / GST Practitioner ID'
      },
      {
        key: 'portfolio_sample',
        label: 'Work Sample / Portfolio Screenshot',
        hint: 'Also add your GitHub/Behance/YouTube link in Social Channels below',
        required: false
      }
    ]
  };

  return [...universal, ...(specificMap[specialtyKey] || specificMap.HOME_REPAIR)];
}
