export type Language = 'en' | 'hi' | 'ta' | 'te' | 'kn' | 'gu' | 'mr' | 'bn';

export interface LanguageOption {
  code: Language;
  label: string;
  nativeLabel: string;
}

export const VENDOR_SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' }
];

export const vendorTranslations: Record<Language, any> = {
  en: {
    portalName: 'ShortEdge Partner Portal',
    onlineStatus: 'Online (Ready for Dispatches)',
    offlineStatus: 'Offline (Not Receiving)',
    emergency247: '24/7 Emergency SOS Active',
    activeDispatches: 'Incoming Emergency SOS Dispatches',
    quoteRequests: 'Quotation Requests (RFQs)',
    subscriptions: 'Daily Deliveries & Subs',
    earnings: 'Earnings & Performance',
    acceptBooking: 'Accept & Dispatch Now',
    verifyStartOtp: 'Verify Customer Start OTP',
    completeService: 'Complete & Upload Pump Bill / Proof',
    submitQuote: 'Submit Itemized Estimate',
    startOtpPlaceholder: '4-digit Start OTP',
    endOtpPlaceholder: '4-digit End OTP',
    receiptAmountLabel: 'Actual Fuel Pump Receipt Amount (₹)',
    uploadProof: 'Attach Pump Receipt / Work Photo',
    materialCost: 'Material Cost (₹)',
    laborCost: 'Labor / Service Cost (₹)',
    deliveryCost: 'Delivery / Freight (₹)',
    taxes: 'Taxes / GST (₹)',
    timelineDays: 'Estimated Completion Days',
    proposalDetails: 'Scope of Work & Materials Used',
    chatWithCustomer: 'Negotiate in Chat',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS Feed',
    rfqsTab: 'RFQs',
    dailyTab: 'Daily',
    earningsTab: 'Earnings',
    shopTab: 'Shop',

    // Summary & KYC Status
    verifiedPro: '✓ Verified Pro',
    kycPending: '⏳ KYC Pending',
    actionNeeded: 'Action Needed',
    manageShopCity: '⚙️ Manage Shop & City',
    viewUploadKyc: '🛡️ View Details & Upload KYC'
  },

  hi: {
    portalName: 'ShortEdge पार्टनर पोर्टल',
    onlineStatus: 'ऑनलाइन (सेवा के लिए तैयार)',
    offlineStatus: 'ऑफलाइन (कोई नई बुकिंग नहीं)',
    emergency247: '24/7 आपातकालीन SOS चालू',
    activeDispatches: 'आपातकालीन SOS बुकिंग्स',
    quoteRequests: 'कोटेशन अनुरोध (RFQ)',
    subscriptions: 'दैनिक दूध व पानी डिलीवरी',
    earnings: 'कुल कमाई व हिसाब-किताब',
    acceptBooking: 'स्वीकार करें व रवाना हों',
    verifyStartOtp: 'ग्राहक का शुरुआती OTP दर्ज करें',
    completeService: 'काम पूरा करें व पेट्रोल पंप बिल/फोटो अपलोड करें',
    submitQuote: 'आइटमवार रेट कोटेशन भेजें',
    startOtpPlaceholder: '4-अंकीय Start OTP',
    endOtpPlaceholder: '4-अंकीय End OTP',
    receiptAmountLabel: 'पेट्रोल पंप की वास्तविक रसीद राशि (₹)',
    uploadProof: 'पंप रसीद या कार्य पूर्णता फोटो अपलोड करें',
    materialCost: 'सामान / मटेरियल खर्च (₹)',
    laborCost: 'मजदूरी / सेवा खर्च (₹)',
    deliveryCost: 'डिलीवरी / भाड़ा खर्च (₹)',
    taxes: 'टैक्स / GST (₹)',
    timelineDays: 'काम पूरा करने के दिन',
    proposalDetails: 'काम का विवरण व उपयोग किए जाने वाले ब्रांड्स',
    chatWithCustomer: 'ग्राहक से चैट / मोलभाव करें',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS फीड',
    rfqsTab: 'कोटेशन',
    dailyTab: 'दैनिक',
    earningsTab: 'कमाई',
    shopTab: 'दुकान',

    // Summary & KYC Status
    verifiedPro: '✓ सत्यापित प्रो',
    kycPending: '⏳ केवाईसी प्रतीक्षारत',
    actionNeeded: 'कार्रवाई आवश्यक',
    manageShopCity: '⚙️ दुकान व क्षेत्र प्रबंधन',
    viewUploadKyc: '🛡️ केवाईसी विवरण व दस्तावेज'
  },

  gu: {
    portalName: 'ShortEdge પાર્ટનર પોર્ટલ',
    onlineStatus: 'ઓનલાઇન (સેવા માટે તૈયાર)',
    offlineStatus: 'ઓફલાઇન (સેવા બંધ)',
    emergency247: '24/7 કટોકટી SOS સક્રિય',
    activeDispatches: 'ઇમરજન્સી SOS બુકિંગ્સ',
    quoteRequests: 'કોટ અંદાજ વિનંતીઓ (RFQ)',
    subscriptions: 'દૈનિક દૂધ અને પાણી વિતરણ',
    earnings: 'કુલ કમાણી અને હિસાબ',
    acceptBooking: 'સ્વીકારો અને રવાના થાઓ',
    verifyStartOtp: 'ગ્રાહકનો શરૂઆતનો OTP દાખલ કરો',
    completeService: 'કામ પૂરું કરો અને પમ્પ બિલ અપલોડ કરો',
    submitQuote: 'વિગતવાર અંદાજ મોકલો',
    startOtpPlaceholder: '4-અંકનો Start OTP',
    endOtpPlaceholder: '4-અંકનો End OTP',
    receiptAmountLabel: 'પેટ્રોલ પમ્પની અસલ રસીદ રકમ (₹)',
    uploadProof: 'રસીદ અથવા કામનો ફોટો જોડો',
    materialCost: 'મટીરીયલ ખર્ચ (₹)',
    laborCost: 'મજૂરી / સેવા ખર્ચ (₹)',
    deliveryCost: 'ડિલિવરી ખર્ચ (₹)',
    taxes: 'ટેક્સ / GST (₹)',
    timelineDays: 'કામ પૂરું કરવાના દિવસો',
    proposalDetails: 'કામની વિગતો અને બ્રાન્ડ્સ',
    chatWithCustomer: 'ગ્રાહક સાથે વાતચીત કરો',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS ફીડ',
    rfqsTab: 'ક્વોટ્સ',
    dailyTab: 'દૈનિક',
    earningsTab: 'કમાણી',
    shopTab: 'દુકાન',

    // Summary & KYC Status
    verifiedPro: '✓ વેરિફાઇડ પ્રો',
    kycPending: '⏳ KYC બાકી',
    actionNeeded: 'જરૂરી કાર્યવાહી',
    manageShopCity: '⚙️ દુકાન અને શહેર સંચાલન',
    viewUploadKyc: '🛡️ KYC દસ્તાવેજો અપલોડ કરો'
  },

  ta: {
    portalName: 'ShortEdge பார்ட்னர் போர்டல்',
    onlineStatus: 'ஆன்லைன் (சேவைக்கு தயார்)',
    offlineStatus: 'ஆஃப்லைன் (முடங்கியுள்ளது)',
    emergency247: '24/7 அவசர உதவி ஆன்',
    activeDispatches: 'அவசர SOS கோரிக்கைகள்',
    quoteRequests: 'விலைப்பட்டியல் கோரிக்கைகள் (RFQ)',
    subscriptions: 'தினசரி பால்-தண்ணீர் விநியோகம்',
    earnings: 'மொத்த வருமானம்',
    acceptBooking: 'ஏற்றுக்கொண்டு புறப்படவும்',
    verifyStartOtp: 'வாடிக்கையாளர் தொடக்க OTP சரிபார்க்கவும்',
    completeService: 'முடிந்தது & பில்/புகைப்படம் பதிவேற்றவும்',
    submitQuote: 'விலைப்பட்டியல் அனுப்பவும்',
    startOtpPlaceholder: '4-இலக்க Start OTP',
    endOtpPlaceholder: '4-இலக்க End OTP',
    receiptAmountLabel: 'பெட்ரோல் பங்க் ரசீது தொகை (₹)',
    uploadProof: 'ரசீது / வேலை புகைப்படம் இணைக்கவும்',
    materialCost: 'பொருட்கள் செலவு (₹)',
    laborCost: 'கூலி / வேலை செலவு (₹)',
    deliveryCost: 'டெலிவரி செலவு (₹)',
    taxes: 'வரி / GST (₹)',
    timelineDays: 'முடிவு செய்யும் நாட்கள்',
    proposalDetails: 'வேலை விவரம் & பயன்படுத்தும் பொருட்கள்',
    chatWithCustomer: 'வாடிக்கையாளரிடம் பேசவும்',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS கோரிக்கைகள்',
    rfqsTab: 'விலைப்பட்டியல்',
    dailyTab: 'தினசரி',
    earningsTab: 'வருமானம்',
    shopTab: 'கடை',

    // Summary & KYC Status
    verifiedPro: '✓ சரிபார்க்கப்பட்டது',
    kycPending: '⏳ KYC நிலுவையில்',
    actionNeeded: 'தேவைப்படுகிறது',
    manageShopCity: '⚙️ கடை அமைப்புகள்',
    viewUploadKyc: '🛡️ KYC ஆவணங்கள் பதிவேற்றவும்'
  },

  te: {
    portalName: 'ShortEdge పార్టనర్ పోర్టల్',
    onlineStatus: 'ఆన్‌లైన్ (సేవకు సిద్ధం)',
    offlineStatus: 'ఆఫ్‌లైన్ (బుకింగ్‌లు రావు)',
    emergency247: '24/7 అత్యవసర SOS ఆన్',
    activeDispatches: 'అత్యవసర SOS బుకింగ్‌లు',
    quoteRequests: 'కొటేషన్ అభ్యర్థనలు (RFQ)',
    subscriptions: 'రోజువారీ డెలివరీలు',
    earnings: 'మొత్తం ఆదాయం',
    acceptBooking: 'అంగీకరించి బయలుదేరండి',
    verifyStartOtp: 'కస్టమర్ ప్రారంభ OTP నమోదు చేయండి',
    completeService: 'పూర్తి చేసి పంప్ బిల్లు/ఫోటో అప్‌లోడ్ చేయండి',
    submitQuote: 'వివరమైన కొటేషన్ పంపండి',
    startOtpPlaceholder: '4-అంకెల Start OTP',
    endOtpPlaceholder: '4-అంకెల End OTP',
    receiptAmountLabel: 'పెట్రోల్ పంప్ అసలు బిల్లు మొత్తం (₹)',
    uploadProof: 'బిల్లు / పని ఫోటో అప్‌లోడ్ చేయండి',
    materialCost: 'మెటీరియల్ ఖర్చు (₹)',
    laborCost: 'కూలీ / సర్వీస్ ఖర్చు (₹)',
    deliveryCost: 'డెలివరీ ఖర్చు (₹)',
    taxes: 'పన్ను / GST (₹)',
    timelineDays: 'పూర్తయ్యే రోజులు',
    proposalDetails: 'పని వివరాలు & వాడే బ్రాండ్లు',
    chatWithCustomer: 'కస్టమర్‌తో మాట్లాడండి',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS ఫీడ్',
    rfqsTab: 'కోట్స్',
    dailyTab: 'రోజువారీ',
    earningsTab: 'ఆదాయం',
    shopTab: 'షాప్',

    // Summary & KYC Status
    verifiedPro: '✓ ధృవీకరించబడింది',
    kycPending: '⏳ KYC పెండింగ్‌లో',
    actionNeeded: 'చర్య అవసరం',
    manageShopCity: '⚙️ షాప్ & నగరం నిర్వహణ',
    viewUploadKyc: '🛡️ KYC పత్రాలు అప్‌లోడ్ చేయండి'
  },

  kn: {
    portalName: 'ShortEdge ಪಾಲುದಾರ ಪೋರ್ಟಲ್',
    onlineStatus: 'ಆನ್‌ಲೈನ್ (ಸೇವೆಗೆ ಸಿದ್ಧ)',
    offlineStatus: 'ಆಫ್‌ಲೈನ್ (ಲಭ್ಯವಿಲ್ಲ)',
    emergency247: '24/7 ತುರ್ತು SOS ಸಕ್ರಿಯ',
    activeDispatches: 'ತುರ್ತು SOS ಬುಕಿಂಗ್‌ಗಳು',
    quoteRequests: 'ದರಪಟ್ಟಿ ವಿನಂತಿಗಳು (RFQ)',
    subscriptions: 'ದೈನಂದಿನ ಹಾಲು-ನೀರು ಡೆಲಿವರಿ',
    earnings: 'ಒಟ್ಟು ಗಳಿಕೆ ಮತ್ತು ಲೆಕ್ಕ',
    acceptBooking: 'ಸ್ವೀಕರಿಸಿ ಮತ್ತು ಹೊರಡಿ',
    verifyStartOtp: 'ಗ್ರಾಹಕರ ಆರಂಭಿಕ OTP ನಮೂದಿಸಿ',
    completeService: 'ಮುಗಿಸಿ ಮತ್ತು ಪೆಟ್ರೋಲ್ ಬಿಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    submitQuote: 'ವಿವರವಾದ ದರಪಟ್ಟಿ ಕಳುಹಿಸಿ',
    startOtpPlaceholder: '4-ಅಂಕಿಯ Start OTP',
    endOtpPlaceholder: '4-ಅಂಕಿಯ End OTP',
    receiptAmountLabel: 'ಪೆಟ್ರೋಲ್ ಪಂಪ್ ರಸೀದಿ ಮೊತ್ತ (₹)',
    uploadProof: 'ಬಿಲ್ ಅಥವಾ ಫೋಟೋ ಲಗತ್ತಿಸಿ',
    materialCost: 'ಸಾಮಗ್ರಿ ವೆಚ್ಚ (₹)',
    laborCost: 'ಕೂಲಿ / ಸೇವಾ ವೆಚ್ಚ (₹)',
    deliveryCost: 'ಡೆಲಿವರಿ ವೆಚ್ಚ (₹)',
    taxes: 'ತೆರಿಗೆ / GST (₹)',
    timelineDays: 'ಪೂರ್ಣಗೊಳಿಸುವ ದಿನಗಳು',
    proposalDetails: 'ಕೆಲಸದ ವಿವರ ಮತ್ತು ಬ್ರ್ಯಾಂಡ್‌ಗಳು',
    chatWithCustomer: 'ಗ್ರಾಹಕರೊಂದಿಗೆ ಮಾತನಾಡಿ',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS ಫೀಡ್',
    rfqsTab: 'ದರಪಟ್ಟಿ',
    dailyTab: 'ದೈನಂದಿನ',
    earningsTab: 'ಗಳಿಕೆ',
    shopTab: 'ಅಂಗಡಿ',

    // Summary & KYC Status
    verifiedPro: '✓ ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    kycPending: '⏳ KYC ಬಾಕಿ ಇದೆ',
    actionNeeded: 'ಕ್ರಮ ಅಗತ್ಯವಿದೆ',
    manageShopCity: '⚙️ ಅಂಗಡಿ & ನಗರ ನಿರ್ವಹಣೆ',
    viewUploadKyc: '🛡️ KYC ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'
  },

  mr: {
    portalName: 'ShortEdge पार्टनर पोर्टल',
    onlineStatus: 'ऑनलाइन (सेवेसाठी सज्ज)',
    offlineStatus: 'ऑफलाइन (बुकिंग बंद)',
    emergency247: '24/7 आणीबाणी SOS चालू',
    activeDispatches: 'आणीबाणी SOS बुकिंग्ज',
    quoteRequests: 'कोटेशन मागण्या (RFQ)',
    subscriptions: 'दररोजचे दूध व पाणी डिलिव्हरी',
    earnings: 'एकूण कमाई व हिशोब',
    acceptBooking: 'स्वीकारा आणि रवाना व्हा',
    verifyStartOtp: 'ग्राहकाचा सुरुवातीचा OTP टाका',
    completeService: 'काम पूर्ण करा व पेट्रोल बिल अपलोड करा',
    submitQuote: 'तपशीलवार कोटेशन पाठवा',
    startOtpPlaceholder: '4-अंकी Start OTP',
    endOtpPlaceholder: '4-अंकी End OTP',
    receiptAmountLabel: 'पेट्रोल पंप पावती रक्कम (₹)',
    uploadProof: 'पावती किंवा कामाचा फोटो जोडा',
    materialCost: 'साहित्य खर्च (₹)',
    laborCost: 'मजुरी / सेवा खर्च (₹)',
    deliveryCost: 'डिलिव्हरी खर्च (₹)',
    taxes: 'टॅक्स / GST (₹)',
    timelineDays: 'काम पूर्ण करण्याचे दिवस',
    proposalDetails: 'कामाचा तपशील व साहित्य ब्रँड्स',
    chatWithCustomer: 'ग्राहकाशी चर्चा करा',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS फीड',
    rfqsTab: 'कोट्स',
    dailyTab: 'दैनिक',
    earningsTab: 'कमाई',
    shopTab: 'दुकान',

    // Summary & KYC Status
    verifiedPro: '✓ सत्यापित व्यावसायिक',
    kycPending: '⏳ KYC प्रलंबित',
    actionNeeded: 'कारवाई आवश्यक',
    manageShopCity: '⚙️ दुकान व्यवस्थापन',
    viewUploadKyc: '🛡️ KYC कागदपत्रे जोडा'
  },

  bn: {
    portalName: 'ShortEdge পার্টনার পোর্টাল',
    onlineStatus: 'অনলাইন (কাজের জন্য প্রস্তুত)',
    offlineStatus: 'অফলাইন (কাজ বন্ধ)',
    emergency247: '24/7 জরুরি SOS সক্রিয়',
    activeDispatches: 'জরুরি SOS বুকিং',
    quoteRequests: 'কোটেশন অনুরোধ (RFQ)',
    subscriptions: 'দৈনিক দুধ ও জল বিতরণ',
    earnings: 'মোট উপার্জন',
    acceptBooking: 'গ্রহণ করুন এবং রওনা হন',
    verifyStartOtp: 'গ্রাহকের শুরুর OTP দিন',
    completeService: 'সম্পন্ন করুন এবং পাম্পের বিল দিন',
    submitQuote: 'দরপত্র পাঠান',
    startOtpPlaceholder: '4-সংখ্যার Start OTP',
    endOtpPlaceholder: '4-সংখ্যার End OTP',
    receiptAmountLabel: 'পেট্রোল পাম্পের রসিদের টাকা (₹)',
    uploadProof: 'বিল বা কাজের ছবি আপলোড করুন',
    materialCost: 'উপকরণ খরচ (₹)',
    laborCost: 'মজুরি খরচ (₹)',
    deliveryCost: 'ডেলিভারি খরচ (₹)',
    taxes: 'ট্যাক্স / GST (₹)',
    timelineDays: 'কাজের সময়সীমা (দিন)',
    proposalDetails: 'কাজের বিবরণ ও ব্র্যান্ড',
    chatWithCustomer: 'গ্রাহকের সাথে কথা বলুন',

    // Mobile Bottom Navigation Tabs
    sosFeedTab: 'SOS ফিড',
    rfqsTab: 'কোটেশন',
    dailyTab: 'দৈনিক',
    earningsTab: 'উপার্জন',
    shopTab: 'দোকান',

    // Summary & KYC Status
    verifiedPro: '✓ যাচাইকৃত প্রো',
    kycPending: '⏳ কেওয়াইসি প্রক্রিয়াধীন',
    actionNeeded: 'পদক্ষেপ প্রয়োজন',
    manageShopCity: '⚙️ দোকান পরিচালনা',
    viewUploadKyc: '🛡️ কেওয়াইসি নথি আপলোড করুন'
  }
};
