export type Tier = 'Luxury' | 'Mid-Range' | 'Budget';

export interface Hotel {
  name: string;
  tier: Tier;
  /** Guide price per night in naira, lowest and highest. */
  price: [number, number];
  /** Minutes by car from Akanu Ibiam airport. */
  airport: number;
  area?: string;
  address?: string;
  /** Only numbers published on the hotel's own website. Booking sites often list an agent's. */
  phone?: string;
  about?: string;
  amenities?: string[];
  /** Path to a photo the hotel has agreed to. Without one, the card shows a drawing. */
  photo?: string;
  book?: string;
  lat?: number;
  lon?: number;
}

export const HOTELS: Hotel[] = [
  {
    name: 'BON Hotel Platinum', tier: 'Luxury', price: [90000, 180000], airport: 15,
    address: '1 Platinum Close, Enugu',
    about: 'A full-service hotel with an outdoor pool, a gym and its own restaurant and bar.',
    amenities: ['Pool', 'Gym', 'Restaurant', 'Bar', 'Secure parking'],
    book: 'https://bonhotels.com', lat: 6.4388958, lon: 7.5149651,
  },
  {
    name: 'MAXBE Continental Hotel', tier: 'Luxury', price: [80000, 170000], airport: 15,
    area: 'Independence Layout', address: '1 Nza Street, Independence Layout',
    about: 'Close to Polo Park Mall and the stadium, with a main pool and a second one for children.',
    amenities: ['Pool', 'Children\'s pool', 'Restaurant', 'Free Wi-Fi', 'Business centre'],
    book: 'https://www.facebook.com/maxbehotel/', lat: 6.4517373, lon: 7.5341683,
  },
  {
    name: 'The Andover Hotel', tier: 'Luxury', price: [80000, 150000], airport: 12,
    area: 'Independence Layout', address: 'Independence Layout, Enugu', phone: '+234 703 903 7507',
    about: 'An 88-room hotel that collects guests from the airport for free and includes breakfast.',
    amenities: ['Free airport shuttle', 'Breakfast included', 'Pool', 'Gym', 'Spa'],
    book: 'https://andoverhotel-ng.com/rooms/',
  },
  {
    name: 'Hotel Presidential by Amber', tier: 'Luxury', price: [100000, 200000], airport: 12,
    area: 'Independence Layout', address: '80 Presidential Road, Independence Layout', phone: '+234 813 135 4508',
    about: 'One of Enugu\'s heritage hotels, newly renovated, with an Olympic-sized pool.',
    amenities: ['Olympic-sized pool', 'Restaurant', 'Conference rooms', 'Open 24 hours'],
    book: 'https://hotelpresidentialbyamber.com',
  },
  {
    name: 'Wells Royale Hotel', tier: 'Luxury', price: [80000, 160000], airport: 12,
    area: 'Independence Layout', address: '21 Alex Ekwueme Street, Independence Layout', phone: '+234 906 634 3333',
    about: 'A calm place to unwind, with spa treatments, a poolside and a lounge for the evening.',
    amenities: ['Spa', 'Pool', 'Gym', 'Restaurant', 'Lounge'],
    book: 'https://wellsroyalehotels.com',
  },
  {
    name: 'Lunar Signature Hotel & Suites', tier: 'Luxury', price: [90000, 160000], airport: 10,
    address: '2 Lunar Crescent, Enugu',
    about: 'A smaller hotel of about 30 rooms with an outdoor pool, a restaurant and a bar.',
    amenities: ['Pool', 'Restaurant', 'Bar', 'Free Wi-Fi', 'Free parking'],
    book: 'https://www.booking.com/hotel/ng/lunar-signature-amp-suites.html',
  },
  {
    name: 'Omedel Luxury Hotel', tier: 'Luxury', price: [100000, 250000], airport: 10,
    area: 'Independence Layout', address: '4 Link Road, Independence Layout',
    about: 'In the business district, with an outdoor pool, a café and a restaurant on site.',
    amenities: ['Pool', 'Breakfast', 'Restaurant', 'Café', 'Free Wi-Fi'],
    book: 'https://www.omedelluxury.com',
  },
  {
    name: 'Ristop Luxury Hotel', tier: 'Luxury', price: [70000, 140000], airport: 15,
    area: 'New Haven', address: '11 Nteje Street, New Haven', phone: '+234 810 494 1692',
    about: 'A city hotel in New Haven with a sky bar for an evening drink above the streets.',
    amenities: ['Sky bar', 'Restaurant', 'Spa'],
    book: 'https://www.ristophotel.com',
  },
  {
    name: 'Zustel Hotel & Suites', tier: 'Luxury', price: [80000, 160000], airport: 15,
    address: 'Umueke Street, Enugu',
    about: 'Around 40 rooms with desks to work at, and breakfast in the morning.',
    amenities: ['Breakfast', 'Restaurant', 'Bar', 'Free Wi-Fi', 'Free parking'],
  },
  {
    name: 'H5 Hotel & Apartments', tier: 'Luxury', price: [70000, 150000], airport: 15,
    area: 'GRA', address: '5 Lugard Avenue, GRA',
    about: 'Rooms with separate sitting areas, handy for families and longer stays.',
    amenities: ['Pool', 'Breakfast', 'Barbecue grills', 'Free Wi-Fi', 'Free parking'],
    book: 'https://www.facebook.com/h5hotelandapartments/', lat: 6.4581502, lon: 7.4904940,
  },
  {
    name: 'Hotel Sunshine', tier: 'Mid-Range', price: [55000, 85000], airport: 12,
    area: 'Independence Layout', address: 'Plot C5 Presidential Road, Independence Layout', phone: '+234 909 900 0230',
    about: 'Seven floors with views over the city, and cabanas and a cocktail bar by the pool.',
    amenities: ['Pool', 'Buffet breakfast', 'Gym', 'Beauty spa', 'Free Wi-Fi'],
    book: 'https://hotelsunshineng.com', lat: 6.4411224, lon: 7.5098567,
  },
  {
    name: 'Muse Boutique Hotel', tier: 'Mid-Range', price: [70000, 120000], airport: 10,
    area: 'Independence Layout', address: 'Plot 18, Independence Layout Phase II',
    about: 'A boutique hotel with a pool and a spa for massages, facials and manicures.',
    amenities: ['Pool', 'Spa', 'Breakfast', 'Restaurant', 'Free Wi-Fi'],
  },
  { name: 'Santorini Hotel', tier: 'Mid-Range', price: [60000, 110000], airport: 12 },
  {
    name: 'Garden Atlantis Hotel', tier: 'Mid-Range', price: [60000, 90000], airport: 15,
    address: '9 Azu-Ogbunike Crescent, Enugu',
    about: 'A simple base for the weekend with a café, a bar and breakfast each morning.',
    amenities: ['Breakfast', 'Café', 'Bar', 'Free Wi-Fi', 'Free parking'],
  },
  { name: 'Twist Hotels Enugu', tier: 'Mid-Range', price: [65000, 110000], airport: 15 },
  {
    name: 'Wellington Blu Hotel & Suites', tier: 'Mid-Range', price: [60000, 100000], airport: 8,
    address: '7 Abagana Street, Enugu',
    about: 'The closest to the airport on this list, with a balcony and a desk in the rooms.',
    amenities: ['Breakfast', 'Balconies', 'Laundry', 'Free Wi-Fi', 'Free parking'],
  },
  {
    name: 'De Bullion Hotel', tier: 'Budget', price: [35000, 55000], airport: 20,
    address: 'Amuri Street, Enugu',
    about: 'The lowest prices here, and still a pool, a garden, a restaurant and a bar.',
    amenities: ['Pool', 'Garden', 'Restaurant', 'Bar', 'Free parking'],
  },
  { name: 'Amazon Luxury', tier: 'Budget', price: [40000, 60000], airport: 20 },
  { name: 'Emmydon Hotel & Suites', tier: 'Budget', price: [50000, 70000], airport: 18 },
];
