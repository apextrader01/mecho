export interface CityHub {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  defaultArea: string;
  areas: string[];
}

export const PHASE1_CITIES: CityHub[] = [
  {
    id: 'bangalore',
    name: 'Bangalore',
    state: 'Karnataka',
    lat: 12.9716,
    lng: 77.5946,
    defaultArea: 'Indiranagar',
    areas: [
      'Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout', 'Electronic City',
      'Jayanagar', 'JP Nagar', 'Marathahalli', 'Bellandur', 'BTM Layout',
      'Hebbal', 'Yelahanka', 'Rajajinagar', 'Malleshwaram', 'Banashankari',
      'Basavanagudi', 'MG Road', 'Bannerghatta Road', 'Sarjapur Road', 'Kengeri',
      'Vijayanagar', 'RT Nagar', 'KR Puram', 'Hennur', 'Kalyan Nagar', 'Domlur'
    ]
  },
  {
    id: 'trivandrum',
    name: 'Trivandrum',
    state: 'Kerala',
    lat: 8.5241,
    lng: 76.9366,
    defaultArea: 'Technopark',
    areas: [
      'Technopark', 'Kazhakootam', 'Kowdiar', 'Pattom', 'Kesavadasapuram',
      'Vazhuthacaud', 'Vellayambalam', 'Sasthamangalam', 'Poojappura', 'Pettah',
      'East Fort', 'Thampanoor', 'Statue', 'Medical College', 'Ulloor',
      'Sreekaryam', 'Peroorkada', 'Vattiyoorkavu', 'Kovalam', 'Vizhinjam',
      'Neyyattinkara', 'Attingal', 'Nemom', 'Karamana', 'Palayam'
    ]
  },
  {
    id: 'kochi',
    name: 'Kochi',
    state: 'Kerala',
    lat: 9.9312,
    lng: 76.2673,
    defaultArea: 'Kakkanad',
    areas: [
      'Kakkanad (Infopark)', 'Edappally', 'MG Road', 'Vyttila', 'Kaloor',
      'Palarivattom', 'Kadavanthra', 'Panampilly Nagar', 'Fort Kochi', 'Mattancherry',
      'Aluva', 'Kalamassery', 'Thrippunithura', 'Maradu', 'Kundannoor',
      'Ernakulam South', 'Ernakulam North', 'Marine Drive', 'Cheranalloor',
      'Angamaly', 'Perumbavoor', 'Thevara', 'Palarivattom Bypass', 'Vennala'
    ]
  },
  {
    id: 'chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    lat: 13.0827,
    lng: 80.2707,
    defaultArea: 'Anna Nagar',
    areas: [
      'Anna Nagar', 'T. Nagar', 'Velachery', 'Adyar', 'OMR (Thoraipakkam)',
      'Sholinganallur', 'Tambaram', 'Porur', 'Guindy', 'Mylapore',
      'Nungambakkam', 'Besant Nagar', 'Thiruvanmiyur', 'Kodambakkam', 'Vadapalani',
      'Ambattur', 'Avadi', 'Perambur', 'Chromepet', 'Pallavaram',
      'Medavakkam', 'ECR', 'Mogappair', 'Kilpauk', 'Alwarpet'
    ]
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    lat: 17.385,
    lng: 78.4867,
    defaultArea: 'HITEC City',
    areas: [
      'HITEC City', 'Madhapur', 'Gachibowli', 'Banjara Hills', 'Jubilee Hills',
      'Kondapur', 'Kukatpally (KPHB)', 'Miyapur', 'Begumpet', 'Secunderabad',
      'Ameerpet', 'Somajiguda', 'Dilsukhnagar', 'LB Nagar', 'Uppal',
      'Manikonda', 'Financial District', 'Nallagandla', 'Kompally', 'Tarnaka',
      'Mehdipatnam', 'Tolichowki', 'Habsiguda', 'Attapur', 'Sainikpuri'
    ]
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    lat: 19.076,
    lng: 72.8777,
    defaultArea: 'Andheri West',
    areas: [
      'Andheri West', 'Andheri East', 'Bandra', 'Powai', 'Lower Parel',
      'Worli', 'Dadar', 'Colaba', 'Fort', 'Juhu',
      'Goregaon', 'Malad', 'Kandivali', 'Borivali', 'Santacruz',
      'Khar', 'Kurla', 'Ghatkopar', 'Chembur', 'Mulund',
      'Thane West', 'Navi Mumbai (Vashi)', 'Nerul', 'Kharghar', 'Mira Road'
    ]
  },
  {
    id: 'noida',
    name: 'Noida',
    state: 'Uttar Pradesh',
    lat: 28.5355,
    lng: 77.391,
    defaultArea: 'Sector 18',
    areas: [
      'Sector 18', 'Sector 62', 'Sector 63', 'Sector 15', 'Sector 16',
      'Sector 37', 'Sector 50', 'Sector 75', 'Sector 76', 'Sector 78',
      'Sector 104', 'Sector 128', 'Sector 137', 'Sector 142', 'Sector 150',
      'Greater Noida West (Noida Ext)', 'Pari Chowk', 'Knowledge Park',
      'Alpha Sector', 'Beta Sector', 'Gamma Sector', 'Film City', 'Sector 44'
    ]
  },
  {
    id: 'delhi_ncr',
    name: 'Delhi / Gurugram',
    state: 'Delhi NCR',
    lat: 28.6139,
    lng: 77.209,
    defaultArea: 'Connaught Place',
    areas: [
      'Connaught Place', 'South Extension', 'Hauz Khas', 'Saket', 'Vasant Kunj',
      'Dwarka', 'Rohini', 'Pitampura', 'Janakpuri', 'Rajouri Garden',
      'Lajpat Nagar', 'Greater Kailash (GK 1 & 2)', 'Karol Bagh', 'Mayur Vihar',
      'Cyber Hub (DLF Phase 1-5)', 'Sohna Road', 'Golf Course Road',
      'Sushant Lok', 'MG Road Gurgaon', 'Udyog Vihar', 'Palam Vihar', 'Nehru Place'
    ]
  },
  {
    id: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    lat: 18.5204,
    lng: 73.8567,
    defaultArea: 'Koregaon Park',
    areas: [
      'Koregaon Park', 'Hinjewadi', 'Baner', 'Wakad', 'Kothrud',
      'Viman Nagar', 'Kharadi', 'Magarpatta', 'Hadapsar', 'Aundh',
      'Shivajinagar', 'Deccan Gymkhana', 'Camp', 'Pimpri-Chinchwad', 'Balewadi',
      'Bavdhan', 'Sinhagad Road', 'Katraj', 'Kondhwa', 'NIBM',
      'Kalyani Nagar', 'Pashan', 'Warje'
    ]
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    state: 'West Bengal',
    lat: 22.5726,
    lng: 88.3639,
    defaultArea: 'Salt Lake',
    areas: [
      'Salt Lake (Sector I-V)', 'New Town', 'Park Street', 'Ballygunge', 'Alipore',
      'Gariahat', 'Jadavpur', 'Tollygunge', 'Behala', 'Dum Dum',
      'Rajarhat', 'Howrah', 'Esplanade', 'Shyambazar', 'Kasba',
      'EM Bypass', 'Ruby', 'Garia', 'Barasat', 'Kankurgachi',
      'Lake Town', 'Bhowanipore', 'Sodepur'
    ]
  }
];

export function findCityByName(name?: string): CityHub {
  if (!name) return PHASE1_CITIES[0];
  const lower = name.toLowerCase();
  return (
    PHASE1_CITIES.find(
      (c) => c.name.toLowerCase() === lower || lower.includes(c.id) || lower.includes(c.name.toLowerCase())
    ) || PHASE1_CITIES[0]
  );
}
