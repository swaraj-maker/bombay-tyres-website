// Content from bombaytyres.com (Nov 2026). Shopping, cart and checkout stay on the Shopify store,
// so every product and size links to its live page for current price and stock.
export const STORE = 'https://bombaytyres.com';
export const PHONE = '+91 99209 24485';
export const PHONE_HREF = 'tel:+919920924485';
export const WA = '919920924485';
export const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

// "from" prices are the lowest listed price per size on the store in Nov 2026 (set of 4).
export const sizes = [
  { in: 12, url: `${STORE}/collections/12-inch` },
  { in: 13, url: `${STORE}/collections/13-inch` },
  { in: 14, url: `${STORE}/collections/14-inch`, from: '24,499' },
  { in: 15, url: `${STORE}/collections/15-inch-1`, from: '32,000' },
  { in: 16, url: `${STORE}/collections/16-inch-1`, from: '37,000' },
  { in: 17, url: `${STORE}/collections/17-inch`, from: '40,000' },
  { in: 18, url: `${STORE}/collections/18-inch-1`, from: '69,000' },
  { in: 20, url: `${STORE}/collections/20-inch` },
];

// Cars come from the store's own "Shop by car" tags on 15–17" products, and 18" for the new Thar.
export const fitments = {
  15: ['Hyundai i20', 'Maruti Baleno', 'Hyundai Venue', 'Kia Sonet', 'Tata Nexon'],
  16: ['Honda City', 'Hyundai Creta', 'Kia Seltos', 'Maruti Brezza', 'Skoda Slavia'],
  17: ['Hyundai Creta', 'Kia Seltos', 'Toyota Hyryder', 'Grand Vitara', 'Innova Crysta'],
  18: ['Mahindra Thar (new)'],
};

export const wheels = [
  { img: '/wheels/onyx-15-black-diamond.png', name: 'Onyx', size: 15, finish: 'Black diamond cut', holes: '5 hole', url: `${STORE}/products/onyx-15-inch-5-hole-black-diamond-cut` },
  { img: '/wheels/onyx-13-red-band.png', name: 'Onyx', size: 13, finish: 'Diamond cut, red band', holes: '', url: `${STORE}/products/diamond-cut-with-red-band` },
  { img: '/wheels/onyx-14-hyper-silver.png', name: 'Onyx', size: 14, finish: 'Gloss hyper silver', holes: '', url: `${STORE}/products/onyx-14-inch-gloss-hyper-silver` },
  { img: '/wheels/flying-eagle-15.png', name: 'Flying Eagle', size: 15, finish: 'Diamond cut, black gloss', holes: '5 hole', url: `${STORE}/products/flying-eagle-15-inch-5-hole-diamond-cut-black-gloss` },
  { img: '/wheels/pro-race-14-claw.png', name: 'Pro Race', size: 14, finish: 'Diamond cut claw', holes: '', url: `${STORE}/products/pro-race-14-inch-diamond-cut-claw` },
  { img: '/wheels/onyx-14-gunmetal.png', name: 'Onyx', size: 14, finish: 'Gunmetal silverware', holes: '', url: `${STORE}/products/onyx-14-inch-gunmetal-silverware` },
  { img: '/wheels/ad-15-gloss-black.png', name: 'AD', size: 15, finish: 'Multi spoke, gloss black', holes: '5 hole', url: `${STORE}/products/ad-15-inch-5-hole-multi-spoke-gloss-black` },
];

// Ordered south → north along the Western line / Western Express Highway.
export const stores = [
  {
    area: 'Santacruz', side: 'West', station: 'Santacruz', img: '/img/store-santacruz.jpg',
    address: 'Shop no. 4 & 7, Sahajanand Society, TPS-6, Milan Subway Rd, Santacruz (W), Mumbai 400054',
    map: 'https://maps.app.goo.gl/6U1oi7fr76Fg7Sty7',
  },
  {
    area: 'Kandivali', side: 'East', station: 'Kandivali', img: '/img/store-kandivali.jpg',
    address: 'Shop no. 35 C, Gokul Nagar II-D, Western Express Hwy, opp. Freemall, Thakur Village, Kandivali (E), Mumbai 400066',
    map: 'https://maps.app.goo.gl/TiSSoeioEsH42xT78',
  },
  {
    area: 'Borivali', side: '', station: 'Borivali', img: '/img/store-borivali.jpg',
    address: '3, Sai Asthan Society, Moolji Nagar, opp. Chamunda Petrol Pump, Borivali, Mumbai 400092',
    map: 'https://maps.app.goo.gl/ksNpBz4GCGyRyAqN9',
  },
  {
    area: 'Dahisar', side: 'East', station: 'Dahisar', img: '/img/store-dahisar.jpg',
    address: 'Swami Vivekananda Marg, near Dahisar Check Naka, opp. Wireless Station, Dahisar (E), Mumbai 400068',
    map: 'https://maps.app.goo.gl/eeG96oFFEMXWUdvA7',
  },
];

// Tyre brands on the signage of our own stores.
export const brands = ['Michelin', 'Bridgestone', 'Yokohama', 'Goodyear', 'JK Tyre'];

export const pitstop = [
  { k: '01', name: 'Fitting', text: 'Your new wheels and tyres mounted by our own crew, at no charge.' },
  { k: '02', name: 'Alignment', text: 'Computerised wheel alignment so the car tracks straight and tyres wear evenly.' },
  { k: '03', name: 'Balancing', text: 'Every wheel balanced before it goes on, for a smooth ride at any speed.' },
];

export const promises = [
  { name: 'Trending designs', text: 'New collections land regularly, from Onyx and Pro Race to AD, Flying Eagle and Momo.' },
  { name: 'Top tyre brands', text: 'The names on our shop fronts, in the sizes Indian roads actually need.' },
  { name: 'Fair price guarantee', text: 'Clear prices, set of four, with no surprises at the counter.' },
  { name: 'Delivered pan-India', text: 'Order online and we ship across India, or pick up at any of our four stores.' },
];
