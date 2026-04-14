// ─── Currency ────────────────────────────────────────────────────────────────
export const USD_TO_AED = 3.67;

/** Convert a price string (legacy "$XX.XX" or new "XX.XX") to an AED amount string */
export const toAED = (priceString) => {
  const numericVal = parseFloat(String(priceString).replace(/[^0-9.]/g, ''));
  // If the original string had a dollar sign, convert it. Otherwise, assume it's already AED.
  if (String(priceString).includes('$')) {
    return (numericVal * USD_TO_AED).toFixed(2);
  }
  return numericVal.toFixed(2);
};

/** Format an AED amount for display (e.g. "AED 110.03") */
export const formatAED = (priceString) => `AED ${toAED(priceString)}`;

// ─── Category slug mapping ───────────────────────────────────────────────────
export const CATEGORY_SLUG_MAP = {
  'Diagnostics': 'diagnostics',
  'Personal Protective Equipment': 'personal-protective-equipment',
  'Wound Care': 'wound-care',
  'Mobility Aids': 'mobility-aids',
  'Personal Care': 'personal-care',
  'Electronics': 'electronics',
};

export const SLUG_TO_CATEGORY = Object.fromEntries(
  Object.entries(CATEGORY_SLUG_MAP).map(([name, slug]) => [slug, name])
);

// ─── Product helpers ─────────────────────────────────────────────────────────
export const getProductById = (id) => {
  return PRODUCTS.find((product) => product.id === id);
};

export const getLatestProducts = () => {
  return PRODUCTS.filter((product) => product.isNew);
}

export const getTopSellers = () => {
  return PRODUCTS.filter((product) => product.isTopSeller);
}

export const getRecommendedProducts = () => {
  return PRODUCTS.filter((product) => product.isRecommended);
}

export const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Services', href: '/services' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export const CATEGORIES = [
  {
    name: 'Diagnostics',
    items: ['Stethoscopes', 'Blood Pressure Monitors', 'Thermometers', 'Pulse Oximeters'],
    image: 'https://images.unsplash.com/photo-1700832082152-0416a3ee5e60?q=80&w=1173&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    highlighted: false,
  },
  {
    name: 'Personal Protective Equipment',
    items: ['Face Masks', 'Gloves', 'Gowns', 'Face Shields'],
    image: 'https://img.freepik.com/free-photo/top-view-medical-gloves-with-mask-eyeglasses-horizontal_176474-1943.jpg?t=st=1764047000~exp=1764050600~hmac=ea0154a9b372ba6948989af18f02b347bde2d7ebd795a0572b52bc1e9fcdf555&w=1480',
    highlighted: true,
  },
  {
    name: 'Wound Care',
    items: ['Bandages', 'Gauze', 'Antiseptics', 'Medical Tape'],
    image: 'https://img.freepik.com/free-photo/overhead-view-medical-equipments-blue-backdrop_23-2147874887.jpg?t=st=1764047115~exp=1764050715~hmac=a214a7b0aaaa6feea756e72db04d64f7b17af53aa351c938f0cdcf5e71e0a3e6&w=1480',
    highlighted: false,
  },
  {
    name: 'Mobility Aids',
    items: ['Wheelchairs', 'Walkers', 'Crutches', 'Canes'],
    image: 'https://img.freepik.com/free-photo/walking-again_1098-16905.jpg?t=st=1764047218~exp=1764050818~hmac=03c1448c6317f40736e969599a680260c9c6e32ce95f45da9722cda86425ee87&w=1480',
    highlighted: false,
  },
];

export const PRODUCTS = [
  {
    id: 1,
    name: 'Advanced Digital Stethoscope',
    description: 'High-fidelity sound for accurate diagnosis.',
    price: '$299.99',
    image: 'https://img.freepik.com/free-photo/overhead-view-stethoscope-blue-background_23-2147874853.jpg?t=st=1764047352~exp=1764050952~hmac=0b884c35efdc80cba49294021e439ad8e8444beee5e7d3cb180a4ba42c85ec26&w=1480',
    isNew: true,
    rating: 4.5,
    reviews: 120,
    category: 'Diagnostics',
  },
  {
    id: 2,
    name: 'N95 Respirator Masks (Box of 20)',
    description: 'Superior protection against airborne particles.',
    price: '$49.99',
    image: 'https://m.media-amazon.com/images/I/51UaW4NTkmL._AC_SX679_.jpg',
    isNew: true,
    rating: 4.8,
    reviews: 350,
    category: 'Personal Protective Equipment',
  },
  {
    id: 3,
    name: 'Sterile Gauze Pads (100 count)',
    description: 'Individually wrapped, highly absorbent.',
    price: '$19.50',
    image: 'https://m.media-amazon.com/images/I/71WvJrq4xAL._AC_SX522_.jpg',
    isNew: false,
    rating: 4.2,
    reviews: 80,
    category: 'Wound Care',
  },
  {
    id: 4,
    name: 'Compact Wheelchair',
    description: 'Lightweight and foldable for easy transport.',
    price: '$450.00',
    image: 'https://m.media-amazon.com/images/I/516KlhGVzHL._AC_SX679_.jpg',
    isNew: true,
    rating: 4.6,
    reviews: 210,
    category: 'Mobility Aids',
  },
  {
    id: 5,
    name: 'Automatic Blood Pressure Monitor',
    description: 'Clinically validated for home and professional use.',
    price: '$75.00',
    image: 'https://f.nooncdn.com/p/pzsku/ZB38F2F667257F05E6D7DZ/45/_/1710748014/11968179-0694-4c8e-ad5f-0480a398bf2b.jpg?width=800',
    isNew: false,
    rating: 4.9,
    reviews: 500,
    category: 'Diagnostics',
  },
  {
    id: 6,
    name: 'Digital Blood Pressure Monitor',
    price: '$65.00',
    image: 'https://f.nooncdn.com/p/pzsku/ZB38F2F667257F05E6D7DZ/45/_/1710748014/11968179-0694-4c8e-ad5f-0480a398bf2b.jpg?width=800',
    rating: 4.7,
    reviews: 300,
    category: 'Diagnostics',
    isTopSeller: true,
  },
  {
    id: 7,
    name: 'KN95 Protective Face Masks',
    price: '$35.00',
    image: 'https://m.media-amazon.com/images/I/61mk4WN+85L._AC_SX679_.jpg',
    rating: 4.5,
    reviews: 500,
    category: 'Personal Protective Equipment',
    isTopSeller: true,
  },
  {
    id: 8,
    name: 'Infrared Thermometer',
    price: '$40.00',
    image: 'https://m.media-amazon.com/images/I/414KqqmG+4L._SX522_.jpg',
    rating: 4.8,
    reviews: 450,
    category: 'Diagnostics',
    isTopSeller: true,
  },
  {
    id: 9,
    name: 'First Aid Kit (Comprehensive)',
    price: '$55.00',
    image: 'https://m.media-amazon.com/images/I/41kV8HbVfhL._AC_SY679_.jpg',
    rating: 4.6,
    reviews: 280,
    category: 'Wound Care',
    isTopSeller: true,
  },
  {
    id: 10,
    name: 'Medical Examination Gloves (Box of 100)',
    price: '$25.00',
    image: 'https://m.media-amazon.com/images/I/51o9pp8ND3L._AC_SX679_.jpg',
    rating: 4.9,
    reviews: 600,
    category: 'Personal Protective Equipment',
    isTopSeller: true,
  },
  {
    id: 11,
    name: 'Digital Thermometer',
    description: 'Fast and accurate temperature readings.',
    price: '$15.99',
    image: 'https://m.media-amazon.com/images/I/31Uiv69KWlL._AC_SX522_.jpg',
    rating: 4.3,
    reviews: 90,
    category: 'Diagnostics',
    isRecommended: true,
  },
  {
    id: 12,
    name: 'First Aid Kit (Compact)',
    description: 'Essential supplies for minor injuries.',
    price: '$29.99',
    image: 'https://m.media-amazon.com/images/I/51f11wCMCzL._AC_SX522_.jpg',
    rating: 4.7,
    reviews: 150,
    category: 'Wound Care',
    isRecommended: true,
  },
  {
    id: 13,
    name: 'Adjustable Walking Cane',
    description: 'Lightweight and sturdy for mobility support.',
    price: '$39.99',
    image: 'https://m.media-amazon.com/images/I/41Aso4eIbxL._AC_SX425_.jpg',
    rating: 4.0,
    reviews: 60,
    category: 'Mobility Aids',
    isRecommended: true,
  },
  {
    id: 14,
    name: 'Electric Toothbrush',
    description: 'Advanced cleaning for a brighter smile.',
    price: '$49.99',
    image: 'https://m.media-amazon.com/images/I/61RyUcYwGrL._AC_SX679_.jpg',
    rating: 4.7,
    reviews: 300,
    category: 'Personal Care',
    isRecommended: true,
  },
  {
    id: 15,
    name: 'Pill Organizer (7-Day)',
    description: 'Conveniently organize daily medication.',
    price: '$8.99',
    image: 'https://m.media-amazon.com/images/I/61PJv-wOAnL._AC_SX679_.jpg',
    rating: 4.6,
    reviews: 200,
    category: 'Personal Care',
    isRecommended: true,
  },
  {
    id: 16,
    name: 'Smart Watch',
    description: 'Monitor your health and fitness on the go.',
    price: '$129.99',
    image: 'https://s.alicdn.com/@sc04/kf/Hf3eb6f7e73fb48bd8d1c2b1f0b6b18c2k.jpg_960x960q80.jpg',
    rating: 4.8,
    reviews: 450,
    category: 'Electronics',
    isRecommended: true,
    isNew: true,
  },
];

export const HEADER_CATEGORIES = [
  'Medical Devices',
  'Personal Care',
  'Home Health',
  'Wellness',
  'Pharmacy',
  'Dental',
  'Lab Supplies',
  'Hospital Equipment',
  'First Aid',
  'Rehabilitation',
];

export const FOOTER_LINKS = {
  'Shop by Category': [
    { name: 'Diagnostics', href: '/category/diagnostics' },
    { name: 'PPE', href: '/category/personal-protective-equipment' },
    { name: 'Wound Care', href: '/category/wound-care' },
    { name: 'Mobility Aids', href: '/category/mobility-aids' },
  ],
  'Customer Service': [
    { name: 'Contact Us', href: '/contact' },
    { name: 'Shipping & Returns', href: '#' },
    { name: 'FAQ', href: '#' },
    { name: 'My Account', href: '#' },
  ],
  'About Us': [
    { name: 'Our Story', href: '/about' },
    { name: 'Services', href: '/services' },
    { name: 'Press', href: '#' },
    { name: 'Blog', href: '#' },
  ],
};
