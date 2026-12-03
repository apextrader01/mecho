'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, hasAuthToken, promptLogin } from '../lib/api';
import {
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  Star,
  Layers,
  Truck,
  ArrowRight,
  Phone,
  Shield,
  Calendar,
  Award,
  AlertCircle,
  Check,
  ExternalLink,
  ChevronRight,
  Coins,
  Lock,
  X,
  Paintbrush,
  Hammer,
  Car,
  Image as ImageIcon,
  Globe,
  Share2,
  Upload,
  Paperclip,
  Trash2
} from 'lucide-react';
import { InstagramIcon, YoutubeIcon, FacebookIcon } from './SocialIcons';
import { VerifiedReviewModal, VendorReviewsModal } from './VerifiedReviewModal';

const DEFAULT_RFQ_FIELD_SPEC = {
  titlePh: 'e.g. Custom Service Requirement Title',
  field1Label: 'Scope / Size',
  field1Ph: 'e.g. Quantity, dimensions, or duration',
  field2Label: 'Quality / Material Tier',
  field2Ph: 'e.g. Standard, Premium, or preferred brand',
  field3Label: 'Coverage / Timeline',
  field3Ph: 'e.g. Rooms, deliverables, or target date',
  descPh: 'Describe exact requirements, preferred schedule, and any special conditions...',
  defaultDesc: 'Detailed custom service request awaiting itemized contractor proposals.'
};

const RFQ_CATEGORY_FIELDS: Record<string, typeof DEFAULT_RFQ_FIELD_SPEC> = {
  'painting-services': {
    titlePh: 'e.g. Complete 3BHK Repainting with Asian Paints Royale',
    field1Label: 'Carpet Area / Size',
    field1Ph: 'e.g. 1,650 sq.ft.',
    field2Label: 'Finish / Paint Brand',
    field2Ph: 'e.g. Asian Paints Royale Luxury',
    field3Label: 'Rooms / Coverage Scope',
    field3Ph: 'e.g. 3 Bedrooms + Living Room + Kitchen',
    descPh: 'Mention surface conditions, wall dampness/putty repair, or accent wall textures...',
    defaultDesc: 'Complete painting and surface prep execution with primer coat and premium finish.'
  },
  'furniture-interiors': {
    titlePh: 'e.g. Modular Kitchen & 3-Door Wardrobe Carpentry',
    field1Label: 'Room / Area Dimensions',
    field1Ph: 'e.g. 10x12 ft L-Shaped Kitchen',
    field2Label: 'Wood / Laminate Grade',
    field2Ph: 'e.g. BWR Marine Ply + Matte Laminate',
    field3Label: 'Units / Scope',
    field3Ph: 'e.g. Kitchen Cabinets + 2 Wardrobes',
    descPh: 'Mention hinges/channels (Hettich/Ebco), loft storage, or reference design details...',
    defaultDesc: 'Custom carpentry and modular interior fabrication with hardware fitting.'
  },
  'vehicle-servicing': {
    titlePh: 'e.g. Front Bumper Denting & Pearl White Repaint',
    field1Label: 'Car / Vehicle Model & Year',
    field1Ph: 'e.g. Hyundai Creta 2022 SX',
    field2Label: 'Paint / Repair Type',
    field2Ph: 'e.g. Oven Booth 2K Paint + Tinkering',
    field3Label: 'Affected Panels / Parts',
    field3Ph: 'e.g. Left Fender, Front Bumper & Door',
    descPh: 'Mention scratch depth, panel replacement vs dent pull, or insurance claim needs...',
    defaultDesc: 'Vehicle denting, painting, and bodyshop restoration assessment.'
  },
  'ac-appliance-repair': {
    titlePh: 'e.g. 2 Split AC Foam Jet Cleaning & R32 Gas Refill',
    field1Label: 'Appliance Type & Count',
    field1Ph: 'e.g. 1.5 Ton Split Inverter AC (x2)',
    field2Label: 'Issue / Service Needed',
    field2Ph: 'e.g. Deep Foam Wash + Full Gas Top-up',
    field3Label: 'Brand & Age',
    field3Ph: 'e.g. LG Dual Inverter (3 yrs old)',
    descPh: 'Mention low cooling, indoor water leakage, noise, or PCB error codes...',
    defaultDesc: 'AC / appliance inspection, deep service, and cooling diagnostics.'
  },
  'cleaning-pest-control': {
    titlePh: 'e.g. Occupied 3BHK Deep Kitchen & Bathroom Sanitization',
    field1Label: 'Property Size / Area',
    field1Ph: 'e.g. 1,500 sq.ft. / 3BHK',
    field2Label: 'Cleaning / Treatment Tier',
    field2Ph: 'e.g. Deep Clean + Odorless Gel Pest Control',
    field3Label: 'Rooms / Focus Zones',
    field3Ph: 'e.g. 3 Bathrooms, Kitchen Chimney & Sofa',
    descPh: 'Mention floor type (marble/wood), hard-water stains, or pest problem zones...',
    defaultDesc: 'Full property deep sanitization and pest control treatment.'
  },
  'wedding-photography': {
    titlePh: 'e.g. 2-Day Candid Wedding & Haldi Coverage with Drone',
    field1Label: 'Event Duration & Dates',
    field1Ph: 'e.g. 2 Days (Haldi + Wedding Reception)',
    field2Label: 'Deliverables Package',
    field2Ph: 'e.g. 4K Highlight Film + 500 Edited Photos',
    field3Label: 'Venue & Guest Count',
    field3Ph: 'e.g. Kowdiar Hall • ~400 Guests',
    descPh: 'Mention candid + traditional crew count, pre-wedding shoot, or album prints...',
    defaultDesc: 'Professional wedding photography & cinematic videography coverage.'
  },
  'bridal-makeup-mehndi': {
    titlePh: 'e.g. HD Airbrush Bridal Makeover + Full-Hand Mehndi',
    field1Label: 'Event Date & Ready Time',
    field1Ph: 'e.g. Muhurtham Morning (6:00 AM Ready)',
    field2Label: 'Makeup & Draping Style',
    field2Ph: 'e.g. MAC / Kryolan HD + Kasavu Draping',
    field3Label: 'People Count',
    field3Ph: 'e.g. 1 Bride + 3 Bridesmaids',
    descPh: 'Mention skin sensitivity, hair extensions/flowers, or venue travel needs...',
    defaultDesc: 'Bridal makeup, saree draping, hair styling, and organic mehndi service.'
  },
  'event-decor-catering': {
    titlePh: 'e.g. Birthday Balloon Backdrop & 80-Pax Veg Buffet',
    field1Label: 'Guest Count / Scale',
    field1Ph: 'e.g. 80 - 100 Guests',
    field2Label: 'Theme / Cuisine Style',
    field2Ph: 'e.g. Pastel Floral Decor + Sadya / Buffet',
    field3Label: 'Venue & Timings',
    field3Ph: 'e.g. Indoor Hall • 6:00 PM - 10:30 PM',
    descPh: 'Mention stage backdrop size, floral requirements, welcome board, or menu...',
    defaultDesc: 'Event stage decor and catering package tailored to guest count.'
  },
  'home-tuition-academics': {
    titlePh: 'e.g. Class 10 CBSE Maths & Science Home Tuition',
    field1Label: 'Class / Board & Subjects',
    field1Ph: 'e.g. Class 10 CBSE • Maths & Physics',
    field2Label: 'Mode & Frequency',
    field2Ph: 'e.g. Home Visit • 5 Days/Week (1.5 hrs)',
    field3Label: 'Goal / Exam Timeline',
    field3Ph: 'e.g. Board Prep & Weekly Chapter Tests',
    descPh: 'Mention student pace, preferred evening timings, and free demo request...',
    defaultDesc: '1-on-1 academic coaching with regular tests and concept clarity.'
  },
  'music-guitar-piano': {
    titlePh: 'e.g. Acoustic Guitar & Keyboard 1-on-1 Coaching',
    field1Label: 'Instrument / Vocal Style',
    field1Ph: 'e.g. Acoustic Guitar / Keyboard (Trinity)',
    field2Label: 'Skill Level & Age',
    field2Ph: 'e.g. Beginner (Age 14)',
    field3Label: 'Mode & Schedule',
    field3Ph: 'e.g. Weekend Home Visits / Online 2x Week',
    descPh: 'Mention whether student has an instrument or preferred genres/exams...',
    defaultDesc: 'Structured 1-on-1 music training with practice milestones.'
  },
  'home-yoga-fitness': {
    titlePh: 'e.g. Morning Therapeutic Yoga & Weight Loss Coaching',
    field1Label: 'Fitness Goal / Focus',
    field1Ph: 'e.g. Fat Loss, Core & Flexibility',
    field2Label: 'Sessions Per Week',
    field2Ph: 'e.g. 5 Mornings/Week • 6:30 AM',
    field3Label: 'Participants & Setting',
    field3Ph: 'e.g. 1-on-1 Home Terrace / Apartment',
    descPh: 'Mention knee/back considerations, equipment available, or diet notes...',
    defaultDesc: 'Personal fitness and yoga sessions customized to health goals.'
  },
  'freelance-design-branding': {
    titlePh: 'e.g. Brand Logo, Packaging Box & Social Kit for Cafe',
    field1Label: 'Deliverables Scope',
    field1Ph: 'e.g. 3 Logo Concepts + Vector Source + Kit',
    field2Label: 'Design Style & Colors',
    field2Ph: 'e.g. Minimalist Modern + Warm Brand Colors',
    field3Label: 'Target Turnaround',
    field3Ph: 'e.g. First Draft in 3 Days • Final in 7 Days',
    descPh: 'Mention business niche, print-ready CMYK files needed, or reference styles...',
    defaultDesc: 'Custom logo, visual identity, and branding deliverables.'
  },
  'freelance-video-editing': {
    titlePh: 'e.g. 12 Instagram Reels + YouTube Vlog Edit with Captions',
    field1Label: 'Video Count & Duration',
    field1Ph: 'e.g. 12 Reels (45s) or 15-min Vlog',
    field2Label: 'Editing Style & Motion',
    field2Ph: 'e.g. Fast B-Roll, Kinetic Captions & SFX',
    field3Label: 'Delivery Format',
    field3Ph: 'e.g. 9:16 4K Export + Thumbnail',
    descPh: 'Mention reference creators, color grading, or monthly retainer preference...',
    defaultDesc: 'High-retention video post-production, captions, and color grading.'
  },
  'freelance-web-ecommerce': {
    titlePh: 'e.g. Mobile-First Store Website with UPI Checkout',
    field1Label: 'Platform / Tech Stack',
    field1Ph: 'e.g. Next.js / Shopify / WooCommerce',
    field2Label: 'Key Pages & Features',
    field2Ph: 'e.g. 5 Pages, Cart, UPI & WhatsApp Order',
    field3Label: 'Catalog Size & Timeline',
    field3Ph: 'e.g. ~40 Products • Launch in 10 Days',
    descPh: 'Mention domain/hosting status, custom design needs, or SEO setup...',
    defaultDesc: 'Responsive web/e-commerce build with payment and mobile optimization.'
  },
  'tax-gst-bookkeeping': {
    titlePh: 'e.g. Monthly GST Filing + Annual ITR-3 Computation',
    field1Label: 'Business Type / Turnover',
    field1Ph: 'e.g. Proprietorship / Pvt Ltd • < ₹1.5 Cr',
    field2Label: 'Filing / Compliance Scope',
    field2Ph: 'e.g. GSTR-1/3B Monthly + Balance Sheet',
    field3Label: 'Volume & Financial Year',
    field3Ph: 'e.g. ~120 Invoices/Month • FY 2025-26',
    descPh: 'Mention Tally/Zoho Books data availability, TDS returns, or notices...',
    defaultDesc: 'Chartered accounting, GST return filing, and tax compliance package.'
  },
  'home-bakes-cakes': {
    titlePh: 'e.g. 2kg Two-Tier Belgian Chocolate Theme Birthday Cake',
    field1Label: 'Cake Weight & Tiers',
    field1Ph: 'e.g. 2 kg • Two-Tier Fondant/Cream',
    field2Label: 'Flavor & Dietary Pref',
    field2Ph: 'e.g. 100% Eggless Dark Chocolate Truffle',
    field3Label: 'Event Date & Theme',
    field3Ph: 'e.g. Saturday 5 PM • Custom Name Topper',
    descPh: 'Mention allergies, message on cake, custom topper, or doorstep delivery time...',
    defaultDesc: 'Fresh custom home-baked celebration cake made to order.'
  },
  'handmade-home-products': {
    titlePh: 'e.g. Handcrafted Bamboo Umbrellas / Clay Terracotta Pots (20 Units)',
    field1Label: 'Quantity / Lot Size',
    field1Ph: 'e.g. 10 Pieces or Custom Bulk Order',
    field2Label: 'Craft Material & Finish',
    field2Ph: 'e.g. Terracotta Clay / Handloom / Wax Soy',
    field3Label: 'Customization & Delivery Date',
    field3Ph: 'e.g. Festival Gift Packing • Within 5 Days',
    descPh: 'Mention dimensions, color palette, gift wrapping, or custom tailoring measurements...',
    defaultDesc: 'Custom handmade artisanal craft product specification.'
  }
};

interface QuotesHubProps {
  onOpenChat: (context: { rfqId: string; receiverId: string; receiverName: string }) => void;
  targetCategorySlug?: string | null;
  targetCategoryTitle?: string | null;
  onClearTargetCategory?: () => void;
}

export default function QuotesHub({
  onOpenChat,
  targetCategorySlug,
  targetCategoryTitle,
  onClearTargetCategory
}: QuotesHubProps) {
  const { user, t, userCoords } = useAuth();
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [selectedRfq, setSelectedRfq] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Escrow Booking Modal State
  const [bookingModalQuote, setBookingModalQuote] = useState<any | null>(null);
  const [startDateChoice, setStartDateChoice] = useState<'tomorrow' | 'weekend' | 'custom'>('tomorrow');
  const [bookingProcessing, setBookingProcessing] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Verified Review & Vendor Reviews Viewer State
  const [reviewRfq, setReviewRfq] = useState<{ rfqId: string; serviceName: string; vendorName: string } | null>(null);
  const [viewingVendorReviews, setViewingVendorReviews] = useState<{ vendorId: string; vendorName: string } | null>(null);

  // New RFQ Form
  const [categorySlug, setCategorySlug] = useState('painting-services');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sqft, setSqft] = useState('');
  const [rooms, setRooms] = useState('');
  const [preferredPaint, setPreferredPaint] = useState('');
  const [lineItems, setLineItems] = useState<{ name: string; qty: string; notes: string }[]>([
    { name: '', qty: '', notes: '' }
  ]);
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [targetMode, setTargetMode] = useState<'all' | 'selected'>('all');
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [nearbyContractors, setNearbyContractors] = useState<any[]>([]);
  const [loadingContractors, setLoadingContractors] = useState(false);

  useEffect(() => {
    if (!showCreateModal) return;
    let active = true;
    async function loadNearbyContractors() {
      setLoadingContractors(true);
      try {
        const lat = userCoords?.lat || 12.9716;
        const lng = userCoords?.lng || 77.5946;
        const cityParam = userCoords?.city ? `&city=${encodeURIComponent(userCoords.city)}` : '';
        const res = await apiRequest(`/vendor/discover?lat=${lat}&lng=${lng}${cityParam}&categorySlug=${categorySlug}`);
        if (active && res.success) {
          setNearbyContractors(res.vendors || []);
        }
      } catch {
        if (active) setNearbyContractors([]);
      } finally {
        if (active) setLoadingContractors(false);
      }
    }
    loadNearbyContractors();
    return () => { active = false; };
  }, [showCreateModal, categorySlug, userCoords?.lat, userCoords?.lng, userCoords?.city]);

  useEffect(() => {
    if (targetCategorySlug) {
      setCategorySlug(targetCategorySlug);
      if (targetCategoryTitle) {
        setTitle(targetCategoryTitle);
      }
      setShowCreateModal(true);
      // Immediately clear preselected props so subsequent re-renders don't overwrite user's typing
      if (onClearTargetCategory) {
        onClearTargetCategory();
      }
    }
  }, [targetCategorySlug, targetCategoryTitle, onClearTargetCategory]);

  const loadRfqs = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('shortedge_token') : null;
    if (!token) {
      setRfqs([]);
      setSelectedRfq(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest('/quotes/my-rfqs');
      if (res.success && res.rfqs) {
        setRfqs(res.rfqs);
        if (res.rfqs.length > 0 && !selectedRfq) {
          loadRfqDetails(res.rfqs[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching RFQs:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRfqDetails = async (id: string) => {
    try {
      const res = await apiRequest(`/quotes/${id}`);
      if (res.success && res.rfq) {
        setSelectedRfq(res.rfq);
      }
    } catch (err) {
      console.error('Error fetching RFQ details:', err);
    }
  };

  useEffect(() => {
    loadRfqs();
  }, [user?.id]);

  const activeFieldSpec = RFQ_CATEGORY_FIELDS[categorySlug] || DEFAULT_RFQ_FIELD_SPEC;
  const selectedRfqFieldSpec =
    (selectedRfq?.category?.slug && RFQ_CATEGORY_FIELDS[selectedRfq.category.slug]) ||
    DEFAULT_RFQ_FIELD_SPEC;

  const handleCategorySelectChange = (nextSlug: string) => {
    setCategorySlug(nextSlug);
    setSelectedVendorIds([]);
    setTargetMode('all');
    if (title.endsWith(' - Request for Quotations')) {
      setTitle('');
    }
  };

  const toggleTargetVendor = (vendorId: string) => {
    setSelectedVendorIds((prev) =>
      prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]
    );
  };

  const handleAttachmentPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setAttachmentFiles((prev) => [...prev, ...files].slice(0, 5));
    e.target.value = '';
  };

  const [rfqFormError, setRfqFormError] = useState<string | null>(null);

  const handleCreateRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    setRfqFormError(null);
    if (!hasAuthToken()) {
      setRfqFormError('Please sign in with your mobile number to post this quote request.');
      promptLogin('Please sign in to submit your Quote Request (your form details are kept).');
      return;
    }
    if (targetMode === 'selected' && selectedVendorIds.length === 0) {
      setRfqFormError('Please select at least 1 specific shop/partner or choose Broadcast to All Matching Shops.');
      return;
    }
    setSubmitting(true);

    try {
      const cleanedItems = lineItems
        .map((it) => ({
          name: it.name.trim(),
          qty: it.qty.trim(),
          notes: it.notes.trim()
        }))
        .filter((it) => it.name.length > 0 || it.qty.length > 0);

      const specsObj = {
        field1Label: activeFieldSpec.field1Label,
        field2Label: activeFieldSpec.field2Label,
        field3Label: activeFieldSpec.field3Label,
        carpetAreaSqft: sqft,
        roomsCoverage: rooms,
        finishType: preferredPaint,
        preferredTimeline: 'Within 7 days',
        lineItems: cleanedItems,
        targetVendorIds: targetMode === 'selected' ? selectedVendorIds : []
      };

      const formData = new FormData();
      formData.append('categorySlug', categorySlug);
      formData.append('title', title);
      formData.append('description', description.trim() || activeFieldSpec.defaultDesc);
      formData.append('locationLat', String(userCoords.lat));
      formData.append('locationLng', String(userCoords.lng));
      formData.append('locationAddress', userCoords.address);
      formData.append('specifications', JSON.stringify(specsObj));
      if (targetMode === 'selected' && selectedVendorIds.length > 0) {
        formData.append('targetVendorIds', JSON.stringify(selectedVendorIds));
      }
      for (const file of attachmentFiles) {
        formData.append('attachments', file);
      }

      const res = await apiRequest('/quotes/rfq', {
        method: 'POST',
        body: formData
      });

      if (res.success && res.rfq) {
        setShowCreateModal(false);
        if (onClearTargetCategory) onClearTargetCategory();
        setTitle('');
        setDescription('');
        setSqft('');
        setPreferredPaint('');
        setRooms('');
        setLineItems([{ name: '', qty: '', notes: '' }]);
        setAttachmentFiles([]);
        setTargetMode('all');
        setSelectedVendorIds([]);
        await loadRfqs();
        loadRfqDetails(res.rfq.id);
      }
    } catch (err: any) {
      setRfqFormError(err.message || 'Failed to post RFQ');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmEscrowBooking = async () => {
    if (!selectedRfq || !bookingModalQuote) return;
    if (!hasAuthToken()) {
      promptLogin('Please sign in to confirm your booking.');
      return;
    }
    setBookingProcessing(true);

    try {
      const res = await apiRequest(`/quotes/${selectedRfq.id}/accept/${bookingModalQuote.id}`, {
        method: 'POST'
      });

      if (res.success) {
        setBookingSuccess(true);
        setTimeout(() => {
          setBookingModalQuote(null);
          setBookingSuccess(false);
          loadRfqDetails(selectedRfq.id);
          loadRfqs();
        }, 1800);
      }
    } catch (err: any) {
      setRfqFormError(err.message || 'Failed to accept quote');
    } finally {
      setBookingProcessing(false);
    }
  };

  // Helper to parse specifications
  const parseSpecs = (specs: any) => {
    if (!specs) return {};
    if (typeof specs === 'object') return specs;
    try {
      return JSON.parse(specs);
    } catch {
      return {};
    }
  };

  const currentSpecs = selectedRfq ? parseSpecs(selectedRfq.specifications) : {};

  return (
    <div className="mb-10 space-y-6">
      {/* 1. High-Impact Hero Banner & Explainer */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-xl border border-indigo-800/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-indigo-500/30 text-indigo-300 border border-indigo-400/30 px-2.5 py-0.5 rounded-full backdrop-blur-sm">
              Engine B: Multi-Vendor Rate Engine
            </span>
            <span className="text-[9px] sm:text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Escrow Protection Active
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black tracking-tight leading-tight">
            Compare Verified Contractor Quotes Side-by-Side
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Post your project specifications once. Verified local workshops and licensed contractors inspect your scope and submit itemized material + labor bids. Compare warranties, portfolios, and ratings before awarding the contract.
          </p>

          {/* Quick Metrics Bar */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 text-xs text-slate-300 font-semibold border-t border-slate-800">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Avg. 3 Itemized Quotes in 30 Mins</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Advance Protected in Escrow</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
              <span>4.8/5 Avg Verified Rating</span>
            </span>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-orange-500/25 active:scale-95 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Post New Project (Get Free Quotes)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: My Posted RFQ List */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-sm text-slate-900 tracking-tight flex items-center gap-1.5">
              <span>My Posted Projects</span>
              <span className="text-[11px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                {rfqs.length}
              </span>
            </h3>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1, 2].map(i => (
                <div key={i} className="h-24 bg-slate-100 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : rfqs.length === 0 ? (
            <div className="p-8 rounded-3xl border border-dashed border-slate-300 bg-white text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-xs text-slate-800">No active projects yet</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Post an RFQ to get itemized quotes for Painting, Carpentry, or Bodywork.</p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-black transition-all"
              >
                Post First Project
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {rfqs.map(rfq => {
                const isSelected = selectedRfq?.id === rfq.id;
                const isAwarded = rfq.status === 'ACCEPTED';
                return (
                  <div
                    key={rfq.id}
                    onClick={() => loadRfqDetails(rfq.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        {rfq.rfqNumber}
                      </span>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isAwarded
                          ? 'bg-emerald-100 text-emerald-800'
                          : rfq.quotesCount > 0
                          ? 'bg-blue-100 text-blue-800 animate-pulse'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {isAwarded ? '✓ Contract Awarded' : `${rfq.quotesCount} Quote(s) Received`}
                      </span>
                    </div>

                    <h4 className="font-black text-xs text-slate-900 leading-snug line-clamp-1">
                      {rfq.title}
                    </h4>

                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                      {rfq.locationAddress}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{new Date(rfq.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                      <span className="text-blue-600 font-bold flex items-center gap-0.5">
                        <span>Inspect Bids</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Complete Project Workspace & Side-by-Side Matrix */}
        <div className="lg:col-span-2 space-y-6">
          {selectedRfq ? (
            <div className="space-y-6">
              {/* 2A. Project Header & Customer Journey Stepper */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-black text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                      {selectedRfq.category?.name || 'Local Service'}
                    </span>
                    <h3 className="font-black text-lg sm:text-xl text-slate-900 leading-tight mt-1.5">
                      {selectedRfq.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
                      <span>📍 {selectedRfq.locationAddress}</span>
                      <span>•</span>
                      <span>ID: {selectedRfq.rfqNumber}</span>
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1">
                    <span className="text-xs font-bold text-slate-400">Bidding Status</span>
                    <span className="text-xs font-black px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {selectedRfq.quotes?.length || 0} Verified Bids Received
                    </span>
                  </div>
                </div>

                {/* Interactive Workflow Stepper */}
                <div>
                  <h5 className="font-black text-[11px] uppercase tracking-wider text-slate-400 mb-3">
                    Project Milestones & Verification Tracker
                  </h5>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                      <div className="flex items-center gap-1.5 font-black text-xs text-emerald-700 mb-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>1. Scope Broadcasted</span>
                      </div>
                      <p className="text-[10px] text-emerald-800">Verified by local workshops</p>
                    </div>

                    <div className={`p-3 rounded-2xl border ${
                      selectedRfq.quotes?.length > 0
                        ? 'bg-blue-50 border-blue-300 text-blue-950 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}>
                      <div className="flex items-center gap-1.5 font-black text-xs text-blue-700 mb-1">
                        <Coins className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>2. Quotes Received</span>
                      </div>
                      <p className="text-[10px] text-blue-800">
                        {selectedRfq.quotes?.length || 0} Itemized proposals
                      </p>
                    </div>

                    <div className={`p-3 rounded-2xl border ${
                      selectedRfq.status === 'ACCEPTED'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}>
                      <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>3. Escrow Deposit</span>
                      </div>
                      <p className="text-[10px]">
                        {selectedRfq.status === 'ACCEPTED' ? '✓ 10% Advance Held' : '10% advance on award'}
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-400">
                      <div className="flex items-center gap-1.5 font-bold text-xs mb-1">
                        <Award className="w-4 h-4 shrink-0" />
                        <span>4. Final Sign-Off</span>
                      </div>
                      <p className="text-[10px]">Pay balance after inspection</p>
                    </div>
                  </div>
                </div>

                {/* Project Scope & Specs Detail Box */}
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Customer Scope & Specifications</span>
                    </span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-bold">
                      Verified Dimensions
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed italic">
                    "{selectedRfq.description || 'Complete residential room painting and surface prep work with premium emulsion.'}"
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px]">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        {currentSpecs.field1Label || selectedRfqFieldSpec.field1Label}
                      </span>
                      <span className="font-black text-slate-900">
                        {currentSpecs.carpetArea || currentSpecs.carpetAreaSqft || 'As Specified'}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        {currentSpecs.field2Label || selectedRfqFieldSpec.field2Label}
                      </span>
                      <span className="font-black text-slate-900 truncate block">
                        {currentSpecs.finishType || 'Standard Tier'}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">
                        {currentSpecs.field3Label || selectedRfqFieldSpec.field3Label}
                      </span>
                      <span className="font-black text-slate-900 truncate block">
                        {currentSpecs.roomsCoverage || currentSpecs.rooms || 'Custom Scope'}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <span className="text-slate-400 block text-[10px]">Preferred Start</span>
                      <span className="font-black text-slate-900 truncate block">{currentSpecs.timeline || currentSpecs.preferredTimeline || 'Within 7 Days'}</span>
                    </div>
                  </div>

                  {Array.isArray(currentSpecs.targetVendorIds) && currentSpecs.targetVendorIds.length > 0 && (
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-200">
                        🎯 Sent directly to {currentSpecs.targetVendorIds.length} chosen shop(s)
                      </span>
                    </div>
                  )}

                  {Array.isArray(currentSpecs.lineItems) && currentSpecs.lineItems.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                        🧾 Typed Products / Materials List ({currentSpecs.lineItems.length})
                      </span>
                      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-[11px]">
                        {currentSpecs.lineItems.map((item: any, idx: number) => (
                          <div key={idx} className="px-3 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900">{idx + 1}. {item.name}</span>
                              {item.notes && <span className="text-slate-500 ml-1.5">({item.notes})</span>}
                            </div>
                            {item.qty && (
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-black text-[10px] shrink-0">
                                {item.qty}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.isArray(selectedRfq.attachments) && selectedRfq.attachments.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                        📎 Uploaded Paper Lists &amp; Estimate Files ({selectedRfq.attachments.length})
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {selectedRfq.attachments.map((url: string, idx: number) => {
                          const isPdf = url.toLowerCase().endsWith('.pdf');
                          return isPdf ? (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 text-xs font-bold text-blue-700"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Document #{idx + 1} (PDF)</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 hover:border-blue-500 bg-white block"
                            >
                              <img src={url} alt={`Estimate ${idx + 1}`} className="w-full h-full object-cover" />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 2B. Rate Benchmarking & Comparison Matrix */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-black text-base text-slate-900 tracking-tight flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Transparent Rate Comparison Matrix</span>
                    </h4>
                    <p className="text-xs text-slate-500">
                      Compare itemized material vs. labor costs and contractor credentials side-by-side.
                    </p>
                  </div>

                  {/* Indiranagar Market Benchmark Pill */}
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <span className="text-amber-800 font-bold">Local Market Benchmark:</span>
                    <span className="font-black text-amber-950">₹31,000 – ₹37,500</span>
                  </div>
                </div>

                {selectedRfq.quotes?.length === 0 ? (
                  <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-200 space-y-3">
                    <Clock className="w-8 h-8 text-blue-500 mx-auto animate-spin" />
                    <div>
                      <p className="font-black text-sm text-slate-800">Your RFQ is broadcasting to nearby verified contractors</p>
                      <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                        Licensed contractors in {userCoords?.area || userCoords?.city || 'your area'} are inspecting your specifications. Quotes with itemized materials and labor will appear here shortly.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedRfq.quotes?.map((quote: any, idx: number) => {
                      const isAwarded = quote.status === 'ACCEPTED';
                      const isBestPrice = idx === 0;

                      return (
                        <div
                          key={quote.id}
                          className={`rounded-3xl border p-5 transition-all flex flex-col justify-between relative ${
                            isAwarded
                              ? 'bg-gradient-to-b from-emerald-50/80 to-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg'
                          }`}
                        >
                          <div className="space-y-4">
                            {/* Card Header & Badges */}
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h5 className="font-black text-base text-slate-900 flex items-center gap-1.5 flex-wrap">
                                    <span>{quote.vendor.businessName}</span>
                                    {quote.vendor?.kycStatus === 'APPROVED' ? (
                                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 rounded-md shadow-2xs" title="Admin Audited & Approved">
                                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                        <span>✓ Verified Pro</span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md">
                                        <span>⏳ Reviewing</span>
                                      </span>
                                    )}
                                  </h5>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setViewingVendorReviews({
                                          vendorId: quote.vendor.id,
                                          vendorName: quote.vendor.businessName
                                        })
                                      }
                                      className="inline-flex items-center gap-1 hover:underline text-slate-700 font-bold"
                                      title="View verified customer reviews & photos"
                                    >
                                      <span className="flex items-center text-amber-500 font-black">
                                        <Star className="w-3.5 h-3.5 fill-amber-500 mr-0.5" />
                                        {quote.vendor.rating || 4.8}
                                      </span>
                                      <span className="text-sky-700 underline">
                                        ({quote.vendor.reviewCount || 0} verified reviews)
                                      </span>
                                    </button>
                                    <span>•</span>
                                    <span className="truncate max-w-[140px]">{quote.vendor.address}</span>
                                  </div>
                                </div>

                                {/* Winner / Best Price Badge */}
                                {isAwarded ? (
                                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow-sm shrink-0">
                                    ✓ Winner
                                  </span>
                                ) : isBestPrice ? (
                                  <span className="text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2.5 py-1 rounded-full shadow-xs shrink-0">
                                    🏆 Best Price
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full shrink-0">
                                    ⭐ Top Rated
                                  </span>
                                )}
                              </div>

                              {/* Contractor Credential Tags */}
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {quote.vendor?.kycStatus === 'APPROVED' ? (
                                  <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
                                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                                    <span>Verified Pro (Admin Approved)</span>
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5 text-amber-500" />
                                    <span>Verification Pending Review</span>
                                  </span>
                                )}
                                <span className="text-[9px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                                  GST Registered
                                </span>
                                <span className="text-[9px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                                  Police Verified Crew
                                </span>
                                <span className="text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md">
                                  Asian Paints Certified
                                </span>
                              </div>

                              {/* Vendor Social Media & Work Channels */}
                              {(quote.vendor?.instagramUrl || quote.vendor?.youtubeUrl || quote.vendor?.facebookUrl || quote.vendor?.websiteUrl) && (
                                <div className="mt-2.5 pt-2 border-t border-slate-100">
                                  <div className="flex items-center gap-1 mb-1.5">
                                    <Share2 className="w-3 h-3 text-orange-500" />
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                      Vendor Channels & Past Work:
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {quote.vendor?.instagramUrl && (
                                      <a
                                        href={quote.vendor.instagramUrl.startsWith('http') ? quote.vendor.instagramUrl : `https://instagram.com/${quote.vendor.instagramUrl.replace('@', '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-gradient-to-r from-pink-500/10 to-rose-500/10 hover:from-pink-500/20 hover:to-rose-500/20 text-pink-700 border border-pink-300/60 shadow-2xs transition-all active:scale-95"
                                        title="View Instagram Reels & Portfolio"
                                      >
                                        <InstagramIcon className="w-3 h-3 text-pink-600" />
                                        <span>Instagram</span>
                                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                      </a>
                                    )}
                                    {quote.vendor?.youtubeUrl && (
                                      <a
                                        href={quote.vendor.youtubeUrl.startsWith('http') ? quote.vendor.youtubeUrl : `https://youtube.com/@${quote.vendor.youtubeUrl.replace('@', '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-red-50 hover:bg-red-100 text-red-700 border border-red-300/60 shadow-2xs transition-all active:scale-95"
                                        title="Watch YouTube Channel & Videos"
                                      >
                                        <YoutubeIcon className="w-3 h-3 text-red-600" />
                                        <span>YouTube</span>
                                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                      </a>
                                    )}
                                    {quote.vendor?.facebookUrl && (
                                      <a
                                        href={quote.vendor.facebookUrl.startsWith('http') ? quote.vendor.facebookUrl : `https://facebook.com/${quote.vendor.facebookUrl}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300/60 shadow-2xs transition-all active:scale-95"
                                        title="Open Facebook Page"
                                      >
                                        <FacebookIcon className="w-3 h-3 text-blue-600" />
                                        <span>Facebook</span>
                                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                      </a>
                                    )}
                                    {quote.vendor?.websiteUrl && (
                                      <a
                                        href={quote.vendor.websiteUrl.startsWith('http') ? quote.vendor.websiteUrl : `https://${quote.vendor.websiteUrl}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300/60 shadow-2xs transition-all active:scale-95"
                                        title="Visit Official Website & Work Gallery"
                                      >
                                        <Globe className="w-3 h-3 text-emerald-600" />
                                        <span>Portfolio</span>
                                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Itemized Price Breakdown Table */}
                            <div className="bg-slate-50 rounded-2xl p-3.5 text-xs space-y-1.5 border border-slate-200/80">
                              <div className="flex justify-between text-slate-600">
                                <span>Materials (Original Asian Paints):</span>
                                <span className="font-bold text-slate-900">₹{quote.materialCost.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="flex justify-between text-slate-600">
                                <span>Skilled Labor & Prep:</span>
                                <span className="font-bold text-slate-900">₹{quote.laborCost.toLocaleString('en-IN')}</span>
                              </div>
                              {quote.deliveryCost > 0 && (
                                <div className="flex justify-between text-slate-600">
                                  <span>Freight / Delivery:</span>
                                  <span className="font-bold text-slate-900">₹{quote.deliveryCost.toLocaleString('en-IN')}</span>
                                </div>
                              )}
                              <div className="flex justify-between text-slate-600">
                                <span>GST & Quality Insurance:</span>
                                <span className="font-bold text-emerald-600">{quote.taxes > 0 ? `₹${quote.taxes}` : 'Included (₹0)'}</span>
                              </div>

                              <div className="pt-2 mt-1 border-t border-slate-200 flex items-center justify-between">
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Estimate</span>
                                  <span className="text-lg font-black text-orange-600">
                                    ₹{quote.totalAmount.toLocaleString('en-IN')}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">10% Advance</span>
                                  <span className="text-xs font-black text-slate-900">
                                    ₹{Math.round(quote.totalAmount * 0.1).toLocaleString('en-IN')} (Escrow)
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Contractor Proposal & Scope */}
                            <div className="space-y-1">
                              <p className="text-xs text-slate-700 leading-relaxed italic bg-blue-50/40 p-2.5 rounded-xl border border-blue-100/60">
                                &ldquo;{quote.proposalDetails}&rdquo;
                              </p>
                              <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold px-1">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-blue-500" />
                                  <span>Execution: <strong>{quote.estimatedDays} Days</strong></span>
                                </span>
                                <span className="text-emerald-700 font-bold">
                                  ✓ Free Post-Paint Floor Cleanup
                                </span>
                              </div>
                            </div>

                            {/* Mini Past Work Preview */}
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                                Recent Work in Indiranagar
                              </span>
                              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-600">
                                <div className="bg-slate-100 rounded-xl p-2 flex items-center gap-1.5 border border-slate-200">
                                  <span className="text-base">🎨</span>
                                  <span className="truncate">Royale Silk Living Room</span>
                                </div>
                                <div className="bg-slate-100 rounded-xl p-2 flex items-center gap-1.5 border border-slate-200">
                                  <span className="text-base">✨</span>
                                  <span className="truncate">Geometric Texture Wall</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons Row */}
                          <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                            <div className="flex items-center gap-2">
                              {/* Direct Chat */}
                              <button
                                onClick={() =>
                                  onOpenChat({
                                    rfqId: selectedRfq.id,
                                    receiverId: quote.vendor.user?.id || quote.vendor.userId || quote.vendorId,
                                    receiverName: quote.vendor.businessName
                                  })
                                }
                                className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                                <span>Chat</span>
                              </button>

                              {/* Direct Phone Call */}
                              <a
                                href={`tel:${quote.vendor.user?.phone || '+919876555144'}`}
                                className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center"
                                title="Call Contractor"
                              >
                                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                              </a>

                              {/* Award & Book */}
                              {!isAwarded && selectedRfq.status !== 'ACCEPTED' && (
                                <button
                                  onClick={() => setBookingModalQuote(quote)}
                                  className="flex-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                                >
                                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                  <span>Accept & Book</span>
                                </button>
                              )}
                            </div>

                            {isAwarded && (
                              <div className="space-y-2">
                                <div className="p-2.5 rounded-xl bg-emerald-100/70 text-emerald-900 text-xs font-bold text-center flex items-center justify-center gap-1.5">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                  <span>Contract Awarded! Partner contacting you for site prep.</span>
                                </div>
                                {selectedRfq.review ? (
                                  <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold text-center">
                                    ✓ Verified Review Posted ({selectedRfq.review.rating}/5 ★)
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReviewRfq({
                                        rfqId: selectedRfq.id,
                                        serviceName: selectedRfq.category?.name || selectedRfq.title,
                                        vendorName: quote.vendor.businessName
                                      })
                                    }
                                    className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm"
                                  >
                                    <Star className="w-3.5 h-3.5 fill-white" />
                                    <span>Write a Verified Review (Add Photo)</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2C. ShortEdge Escrow Shield & Consumer Protection Guarantee */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white border border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  <h4 className="font-black text-base tracking-tight">
                    ShortEdge Home Projects Escrow & Warranty Shield
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-200 block text-sm flex items-center gap-1">
                      <span>🛡️ 100% Escrow Safety</span>
                    </span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Your 10% advance deposit is held securely in ShortEdge Escrow. Funds are released to the contractor only after you inspect and approve milestones.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-200 block text-sm flex items-center gap-1">
                      <span>🎨 Genuine Materials Guarantee</span>
                    </span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      100% genuine barcode-sealed Asian Paints / Berger containers opened on-site in front of you. Zero dilution or counterfeit materials.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-200 block text-sm flex items-center gap-1">
                      <span>⏱️ 1-Year Quality Warranty</span>
                    </span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Includes 1-Year Anti-Peeling & Anti-Fungal warranty. If peeling or shade discrepancy occurs, ShortEdge covers free rework up to ₹10,000.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 space-y-2">
              <FileText className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="font-bold text-sm text-slate-700">Select an RFQ project on the left to inspect side-by-side quotes</p>
              <p className="text-xs text-slate-400">Or post a new project to invite verified local contractors.</p>
            </div>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL 1: ESCROW BOOKING & WORK ORDER MODAL */}
      {/* ==================================================================== */}
      {bookingModalQuote && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Award Contract & Deposit Escrow</h3>
                  <p className="text-xs text-slate-500">ShortEdge Consumer Protection Guarantee</p>
                </div>
              </div>
              <button
                onClick={() => setBookingModalQuote(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contractor Summary */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Selected Contractor:</span>
                <span className="font-black text-slate-900 flex items-center gap-1.5">
                  <span>{bookingModalQuote.vendor.businessName}</span>
                  {bookingModalQuote.vendor?.kycStatus === 'APPROVED' && (
                    <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.2 rounded-md">
                      ✓ Verified
                    </span>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Total Project Amount:</span>
                <span className="font-black text-slate-900">₹{bookingModalQuote.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 font-bold text-emerald-700">
                <span>10% Advance Deposit (Escrow):</span>
                <span className="text-sm font-black">₹{Math.round(bookingModalQuote.totalAmount * 0.1).toLocaleString('en-IN')}</span>
              </div>
              {(bookingModalQuote.vendor?.instagramUrl || bookingModalQuote.vendor?.youtubeUrl || bookingModalQuote.vendor?.websiteUrl) && (
                <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80 text-[10px]">
                  <span className="text-slate-500 font-bold">Portfolio:</span>
                  {bookingModalQuote.vendor?.instagramUrl && (
                    <a
                      href={bookingModalQuote.vendor.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-pink-600 hover:underline flex items-center gap-0.5"
                    >
                      <InstagramIcon className="w-3 h-3" /> Instagram
                    </a>
                  )}
                  {bookingModalQuote.vendor?.youtubeUrl && (
                    <a
                      href={bookingModalQuote.vendor.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-red-600 hover:underline flex items-center gap-0.5"
                    >
                      <YoutubeIcon className="w-3 h-3" /> YouTube
                    </a>
                  )}
                  {bookingModalQuote.vendor?.websiteUrl && (
                    <a
                      href={bookingModalQuote.vendor.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-600 hover:underline flex items-center gap-0.5"
                    >
                      <Globe className="w-3 h-3" /> Site
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Start Date Picker */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase text-slate-700">
                Preferred Work Start Date
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setStartDateChoice('tomorrow')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                    startDateChoice === 'tomorrow'
                      ? 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => setStartDateChoice('weekend')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                    startDateChoice === 'weekend'
                      ? 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  This Weekend
                </button>
                <button
                  type="button"
                  onClick={() => setStartDateChoice('custom')}
                  className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                    startDateChoice === 'custom'
                      ? 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  Next Week
                </button>
              </div>
            </div>

            {/* Escrow Terms */}
            <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200 text-[11px] text-emerald-900 flex items-start gap-2">
              <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Your ₹{Math.round(bookingModalQuote.totalAmount * 0.1).toLocaleString('en-IN')} advance remains 100% protected in ShortEdge Escrow. The contractor does not receive this payment until you inspect and sign off on surface preparation.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBookingModalQuote(null)}
                className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmEscrowBooking}
                disabled={bookingProcessing || bookingSuccess}
                className="flex-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 text-white font-black text-xs shadow-lg shadow-emerald-600/25 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              >
                {bookingSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Contract Awarded!</span>
                  </>
                ) : bookingProcessing ? (
                  <span>Securing in Escrow...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm & Deposit ₹{Math.round(bookingModalQuote.totalAmount * 0.1).toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: POST RFQ PROJECT MODAL */}
      {/* ==================================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-t-[28px] sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[88dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain flex flex-col space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  Post Request for Quotation (RFQ)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Broadcast specifications to verified contractors in {userCoords?.area || userCoords?.city || 'your area'}.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setShowCreateModal(false);
                  if (onClearTargetCategory) onClearTargetCategory();
                }}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRfq} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Service Category
                </label>
                <select
                  value={categorySlug}
                  onChange={(e) => handleCategorySelectChange(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <optgroup label="🏠 Home & Renovation">
                    <option value="painting-services">🎨 House Painting & Wall Textures</option>
                    <option value="furniture-interiors">🪑 Custom Carpentry & Modular Interiors</option>
                    <option value="vehicle-servicing">🚗 Car Denting, Painting & Bodywork</option>
                    <option value="ac-appliance-repair">❄️ AC Service & Gas Refill</option>
                    <option value="cleaning-pest-control">✨ Deep House Cleaning & Pest Control</option>
                  </optgroup>
                  <optgroup label="💍 Weddings & Events">
                    <option value="wedding-photography">📸 Wedding & Pre-Wedding Photography</option>
                    <option value="bridal-makeup-mehndi">💄 Bridal Makeup & Organic Mehndi Artists</option>
                    <option value="event-decor-catering">🎉 Birthday, Haldi & Event Decorators</option>
                  </optgroup>
                  <optgroup label="🎓 Tutors & Personal Coaches">
                    <option value="home-tuition-academics">🎓 Home & Online Tutors (Class 1-12)</option>
                    <option value="music-guitar-piano">🎸 Music, Guitar & Singing Teachers</option>
                    <option value="home-yoga-fitness">🧘 Personal Yoga & Fitness Trainers</option>
                  </optgroup>
                  <optgroup label="💻 Freelancers & Digital Gigs">
                    <option value="freelance-design-branding">🎨 Graphic Design, Logos & Branding</option>
                    <option value="freelance-video-editing">🎬 Video Editing & Reels Production</option>
                    <option value="freelance-web-ecommerce">💻 Website & Shopify Store Development</option>
                    <option value="tax-gst-bookkeeping">📊 Local CA, GST & Income Tax Filing</option>
                  </optgroup>
                  <optgroup label="🍱 Home Bakers &amp; Artisans">
                    <option value="home-bakes-cakes">🎂 Custom Home Bakes &amp; Designer Cakes</option>
                    <option value="handmade-home-products">🎨 Handmade Crafts, Pots &amp; Home Products</option>
                  </optgroup>
                </select>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="font-black text-[11px] text-slate-800 dark:text-slate-100">
                    {loadingContractors
                      ? `Scanning verified shops near ${userCoords?.area || userCoords?.city || 'you'}...`
                      : nearbyContractors.filter(v => v.withinRadius).length > 0
                      ? `🟢 ${nearbyContractors.filter(v => v.withinRadius).length} Local Shop${nearbyContractors.filter(v => v.withinRadius).length > 1 ? 's' : ''} matched in ${userCoords?.city || 'your area'}`
                      : `📡 Broadcasting to verified shops across ${userCoords?.city || 'your region'}`}
                  </div>

                  {/* All Shops vs Specific Shop(s) Switch */}
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setTargetMode('all')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all ${
                        targetMode === 'all'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      📢 All Related Shops
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetMode('selected')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-all ${
                        targetMode === 'selected'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      🎯 Specific Shop{selectedVendorIds.length > 0 ? ` (${selectedVendorIds.length})` : ''}
                    </button>
                  </div>
                </div>

                {!loadingContractors && nearbyContractors.length > 0 && targetMode === 'all' && (
                  <div className="flex flex-wrap gap-1.5">
                    {nearbyContractors.slice(0, 4).map((v) => (
                      <span
                        key={v.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                      >
                        <span>{v.isOnline ? '🟢' : '📍'}</span>
                        <span>{v.businessName}</span>
                        <span className="text-slate-400">• {v.distanceKm} km</span>
                      </span>
                    ))}
                  </div>
                )}

                {!loadingContractors && targetMode === 'selected' && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                    {nearbyContractors.length === 0 ? (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold">
                        No registered shops found yet in this category. Switch to &ldquo;All Related Shops&rdquo; to broadcast as soon as shops join.
                      </p>
                    ) : (
                      nearbyContractors.map((v) => {
                        const picked = selectedVendorIds.includes(v.id);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => toggleTargetVendor(v.id)}
                            className={`w-full text-left px-2.5 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 transition-all ${
                              picked
                                ? 'bg-indigo-50 dark:bg-indigo-950/70 border-indigo-500 text-indigo-950 dark:text-indigo-100 ring-1 ring-indigo-500'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-black truncate flex items-center gap-1.5">
                                <span>{v.isOnline ? '🟢' : '📍'}</span>
                                <span>{v.businessName}</span>
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {v.address || v.city} • {v.distanceKm} km • ⭐ {v.rating || 4.8}
                              </div>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                                picked
                                  ? 'bg-indigo-600 border-indigo-600 text-white'
                                  : 'border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {picked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={activeFieldSpec.titlePh}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                    {activeFieldSpec.field1Label}
                  </label>
                  <input
                    type="text"
                    value={sqft}
                    onChange={(e) => setSqft(e.target.value)}
                    placeholder={activeFieldSpec.field1Ph}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                    {activeFieldSpec.field2Label}
                  </label>
                  <input
                    type="text"
                    value={preferredPaint}
                    onChange={(e) => setPreferredPaint(e.target.value)}
                    placeholder={activeFieldSpec.field2Ph}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                  {activeFieldSpec.field3Label}
                </label>
                <input
                  type="text"
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  placeholder={activeFieldSpec.field3Ph}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Detailed Scope & Special Requirements
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={activeFieldSpec.descPh}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              {/* Type Products / Materials One-by-One */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-black uppercase text-slate-800 dark:text-slate-100">
                      🧾 Add Products / Materials One by One (Optional)
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      List each paint shade, hardware, item, or deliverable with quantity &amp; brand
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLineItems((prev) => [...prev, { name: '', qty: '', notes: '' }])}
                    className="px-2.5 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black flex items-center gap-1 shrink-0 active:scale-95 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {lineItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, name: val } : r)));
                        }}
                        placeholder={`Item #${idx + 1} name / spec`}
                        className="col-span-6 text-[11px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        value={item.qty}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: val } : r)));
                        }}
                        placeholder="Qty / Unit"
                        className="col-span-3 text-[11px] px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, notes: val } : r)));
                        }}
                        placeholder="Brand/Note"
                        className={`${lineItems.length > 1 ? 'col-span-2' : 'col-span-3'} text-[11px] px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500`}
                      />
                      {lineItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="col-span-1 p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 flex items-center justify-center"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Upload Written Paper List / BoQ / Photos / PDF */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-black uppercase text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                      <span>Upload Written Paper List / Estimate / Photos (Up to 5)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Attach handwritten material slip, paint BoQ, site photos, or PDF quotation sheet
                    </span>
                  </div>
                  <label className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-black dark:hover:bg-blue-500 text-white text-[11px] font-black cursor-pointer flex items-center gap-1 shrink-0 active:scale-95 transition-all">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload File</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                      onChange={handleAttachmentPick}
                      className="hidden"
                    />
                  </label>
                </div>

                {attachmentFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {attachmentFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                      >
                        {f.type === 'application/pdf' ? (
                          <FileText className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        ) : (
                          <ImageIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        )}
                        <span className="truncate max-w-[140px]">{f.name}</span>
                        <button
                          type="button"
                          onClick={() => setAttachmentFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {rfqFormError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold">
                  {rfqFormError}
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-2 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 text-white text-xs font-black shadow-md shadow-blue-500/25 active:scale-95 transition-all"
                >
                  {submitting
                    ? 'Sending Quote Request...'
                    : targetMode === 'selected'
                    ? `Send Directly to ${selectedVendorIds.length || 0} Selected Shop(s)`
                    : 'Broadcast to All Related Shops'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reviewRfq && (
        <VerifiedReviewModal
          isOpen={!!reviewRfq}
          onClose={() => setReviewRfq(null)}
          targetType="RFQ"
          targetId={reviewRfq.rfqId}
          serviceName={reviewRfq.serviceName}
          vendorName={reviewRfq.vendorName}
          onSuccess={() => {
            if (selectedRfq) loadRfqDetails(selectedRfq.id);
            loadRfqs();
          }}
        />
      )}

      {viewingVendorReviews && (
        <VendorReviewsModal
          isOpen={!!viewingVendorReviews}
          onClose={() => setViewingVendorReviews(null)}
          vendorId={viewingVendorReviews.vendorId}
          vendorName={viewingVendorReviews.vendorName}
        />
      )}
    </div>
  );
}
