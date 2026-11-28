import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import connectDB from '../config/db.js';
import Admin from '../models/Admin.js';
import MenuItem from '../models/MenuItem.js';
import Reservation from '../models/Reservation.js';
import Review from '../models/Review.js';
import RestaurantSettings from '../models/RestaurantSettings.js';
import Newsletter from '../models/Newsletter.js';
import ActivityLog from '../models/ActivityLog.js';

const dateOffset = (days) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().slice(0, 10);
};

const SEED_MENU = [
  {
    name: 'Midnight Truffle Pasta',
    description:
      'Hand-rolled black pepper tagliolini folded into roasted shallot and black truffle emulsion, finished with 36-month Parmigiano crisp and lemon thyme.',
    price: 980,
    category: 'Main Course',
    image: '/images/dish-truffle-pasta.jpg',
    ingredients: ['Black Pepper Tagliolini', 'Perigord Truffle', 'Cultured Butter', '36-Month Parmigiano', 'Lemon Thyme'],
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    dietaryTags: ['Vegetarian'],
    spiceLevel: 'None',
    preparationTime: 22,
    availability: true,
    isPopular: true,
    isChefSpecial: true,
    isNewDish: false,
    popularityScore: 98,
  },
  {
    name: 'Firecracker Paneer',
    description:
      'House-pressed cottage cheese smoked over applewood, glazed in fermented Kashmiri chili honey with blistered Padrón peppers and charred scallion.',
    price: 640,
    category: 'Starters',
    image: '/images/dish-firecracker-paneer.jpg',
    ingredients: ['Smoked Paneer', 'Kashmiri Chili Glaze', 'Padrón Peppers', 'Wildflower Honey', 'Charred Scallion'],
    allergens: ['Dairy'],
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    spiceLevel: 'Fiery',
    preparationTime: 16,
    availability: true,
    isPopular: true,
    isChefSpecial: false,
    isNewDish: false,
    popularityScore: 94,
  },
  {
    name: 'Citrus Garden Bowl',
    description:
      'Ruby grapefruit and blood orange segments layered over bitter Castelfranco radicchio, shaved fennel, toasted pepitas, and tarragon-verjus dressing.',
    price: 560,
    category: 'Starters',
    image: '/images/dish-citrus-bowl.svg',
    ingredients: ['Blood Orange', 'Ruby Grapefruit', 'Castelfranco Radicchio', 'Shaved Fennel', 'Toasted Pepitas', 'Tarragon Oil'],
    allergens: [],
    dietaryTags: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'],
    spiceLevel: 'None',
    preparationTime: 12,
    availability: true,
    isPopular: true,
    isChefSpecial: false,
    isNewDish: true,
    popularityScore: 89,
  },
  {
    name: 'Ember Grilled Chicken',
    description:
      'Pasture-raised chicken roasted over white-oak embers, served alongside charred baby leeks, smoked garlic purée, and thyme-miso pan jus.',
    price: 1050,
    category: 'Main Course',
    image: '/images/dish-ember-chicken.jpg',
    ingredients: ['Pasture Chicken', 'White-Oak Smoke', 'Baby Leeks', 'Black Garlic', 'White Miso Jus'],
    allergens: ['Soy'],
    dietaryTags: ['Non-Vegetarian', 'Gluten-Free', 'Dairy-Free'],
    spiceLevel: 'Mild',
    preparationTime: 26,
    availability: true,
    isPopular: true,
    isChefSpecial: true,
    isNewDish: false,
    popularityScore: 95,
  },
  {
    name: 'Velvet Chocolate Dessert',
    description:
      '72% single-origin dark chocolate ganache ribbon, macerated blackberries, tart hibiscus reduction, and quenelle of toasted vanilla bean cream.',
    price: 540,
    category: 'Desserts',
    image: '/images/dish-velvet-chocolate.jpg',
    ingredients: ['72% Dark Chocolate', 'Blackberries', 'Hibiscus Reduction', 'Madagascar Vanilla Cream', 'Cacao Nib Crisp'],
    allergens: ['Dairy', 'Eggs'],
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    spiceLevel: 'None',
    preparationTime: 14,
    availability: true,
    isPopular: true,
    isChefSpecial: true,
    isNewDish: false,
    popularityScore: 96,
  },
  {
    name: 'Golden Hour Mocktail',
    description:
      'Cold-pressed yuzu and charred mandarin cordial brightened with crushed garden mint, saffron mist, and fine botanical sparkling water.',
    price: 420,
    category: 'Drinks',
    image: '/images/dish-golden-mocktail.svg',
    ingredients: ['Yuzu Juice', 'Charred Mandarin', 'Saffron Mist', 'Garden Mint', 'Sparkling Botanical Water'],
    allergens: [],
    dietaryTags: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'],
    spiceLevel: 'None',
    preparationTime: 6,
    availability: true,
    isPopular: true,
    isChefSpecial: false,
    isNewDish: true,
    popularityScore: 91,
  },
  {
    name: 'Charred Maitake & Black Sesame',
    description:
      'Pressed maitake mushroom cluster roasted crisp in smoked sesame tare, perched over whipped tofu-yuzu cream and pickled mustard seed.',
    price: 690,
    category: 'Starters',
    image: '/images/hero-dining.jpg',
    ingredients: ['Maitake Mushroom', 'Black Sesame', 'Silken Tofu', 'Yuzu Kosho', 'Pickled Mustard Seed'],
    allergens: ['Sesame', 'Soy'],
    dietaryTags: ['Vegan', 'Vegetarian', 'Dairy-Free'],
    spiceLevel: 'Mild',
    preparationTime: 18,
    availability: true,
    isPopular: false,
    isChefSpecial: true,
    isNewDish: true,
    popularityScore: 84,
  },
  {
    name: 'Saffron & Roasted Bone Marrow Risotto',
    description:
      'Acquerello carnaroli rice slowly simmered in roasted veal stock, wild saffron threads, bone marrow butter, and crispy sage.',
    price: 1250,
    category: 'Main Course',
    image: '/images/story-kitchen.jpg',
    ingredients: ['Acquerello Rice', 'Saffron Threads', 'Roasted Bone Marrow', 'Crispy Sage', 'Aged Pecorino'],
    allergens: ['Dairy'],
    dietaryTags: ['Non-Vegetarian', 'Gluten-Free'],
    spiceLevel: 'None',
    preparationTime: 28,
    availability: true,
    isPopular: false,
    isChefSpecial: true,
    isNewDish: false,
    popularityScore: 87,
  },
  {
    name: 'Smoked Aubergine Mille-Feuille',
    description:
      'Paper-thin roasted Japanese eggplant layered with spiced tomato confit, pine nut gremolata, and charred herb oil.',
    price: 820,
    category: 'Main Course',
    image: '/images/dish-firecracker-paneer.jpg',
    ingredients: ['Japanese Eggplant', 'Heirloom Tomato Confit', 'Toasted Pine Nuts', 'Oregano Oil'],
    allergens: ['Tree Nuts'],
    dietaryTags: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free'],
    spiceLevel: 'Medium',
    preparationTime: 22,
    availability: true,
    isPopular: false,
    isChefSpecial: false,
    isNewDish: true,
    popularityScore: 82,
  },
  {
    name: 'Cardamom Fig & Olive Oil Cake',
    description:
      'Warm pistachio-olive oil sponge steeped in green cardamom syrup with roasted black mission figs and cultured labneh sorbet.',
    price: 520,
    category: 'Desserts',
    image: '/images/dish-velvet-chocolate.jpg',
    ingredients: ['Green Cardamom', 'Black Mission Figs', 'Extra Virgin Olive Oil', 'Pistachio', 'Labneh Sorbet'],
    allergens: ['Gluten', 'Dairy', 'Tree Nuts', 'Eggs'],
    dietaryTags: ['Vegetarian'],
    spiceLevel: 'None',
    preparationTime: 14,
    availability: true,
    isPopular: false,
    isChefSpecial: false,
    isNewDish: false,
    popularityScore: 80,
  },
  {
    name: 'Plum & Smoked Rosemary Tonic',
    description:
      'Macerated damson plum shrub shaken with burnt rosemary smoke, pink peppercorn bitters, and dry tonic.',
    price: 440,
    category: 'Drinks',
    image: '/images/dish-golden-mocktail.svg',
    ingredients: ['Damson Plum', 'Burnt Rosemary', 'Pink Peppercorn', 'Quinine Tonic'],
    allergens: [],
    dietaryTags: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free'],
    spiceLevel: 'None',
    preparationTime: 5,
    availability: true,
    isPopular: false,
    isChefSpecial: true,
    isNewDish: false,
    popularityScore: 85,
  },
  {
    name: 'Burrata & Charred Persimmon',
    description:
      'Hand-pulled Puglia burrata over blistered autumn persimmon, crushed coriander seed, and aged balsamic.',
    price: 680,
    category: 'Starters',
    image: '/images/dish-citrus-bowl.svg',
    ingredients: ['Puglia Burrata', 'Fuyu Persimmon', 'Coriander Seed', 'Aged Modenese Balsamic'],
    allergens: ['Dairy'],
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    spiceLevel: 'None',
    preparationTime: 10,
    availability: false,
    isPopular: false,
    isChefSpecial: false,
    isNewDish: false,
    popularityScore: 76,
  },
];

const SEED_REVIEWS = [
  {
    customerName: 'Maya Lin-Kovacs',
    email: 'maya.demo@example.com',
    reservationReference: 'US-2026-DEMO01',
    rating: 5,
    ratingsBreakdown: { food: 5, service: 5, ambience: 5, overall: 5 },
    category: 'Overall Experience',
    message:
      'Demo guest review: We came for a quiet anniversary table by the window and ended up talking with the pastry chef about how they smoke the blackberries. Nothing felt rushed or rehearsed.',
    approved: true,
    isDemo: true,
  },
  {
    customerName: 'Arjun Deshmukh',
    email: 'arjun.demo@example.com',
    reservationReference: 'US-2026-DEMO02',
    rating: 5,
    ratingsBreakdown: { food: 5, service: 5, ambience: 5, overall: 5 },
    category: 'Food',
    message:
      'Demo guest review: The Firecracker Paneer has real woodsmoke depth instead of cheap heat, and the Golden Hour Mocktail is the first zero-proof pairing I actually ordered twice.',
    approved: true,
    isDemo: true,
  },
  {
    customerName: 'Claire Beaumont',
    email: 'claire.demo@example.com',
    reservationReference: 'US-2026-DEMO03',
    rating: 5,
    ratingsBreakdown: { food: 5, service: 5, ambience: 5, overall: 5 },
    category: 'Ambience',
    message:
      'Demo guest review: Plum walls, candlelight, and a playlist that lets you actually hear the person across from you. Our group of seven felt completely looked after.',
    approved: true,
    isDemo: true,
  },
  {
    customerName: 'Devon Ortiz',
    email: 'devon.demo@example.com',
    reservationReference: 'US-2026-DEMO04',
    rating: 4,
    ratingsBreakdown: { food: 5, service: 4, ambience: 5, overall: 4 },
    category: 'Service',
    message:
      'Demo guest review: Midnight Truffle Pasta lived up to its name. Adjusting our seating time through the online tracker took two minutes and the host replied right away.',
    approved: true,
    isDemo: true,
  },
];

const SEED_RESERVATIONS = [
  {
    referenceId: 'US-2026-A7K92X',
    customerName: 'Nadia Kulkarni',
    phone: '+91 98450 21480',
    email: 'nadia@sterlingstudio.co',
    reservationDate: dateOffset(0),
    preferredTime: '19:30',
    guestCount: 4,
    occasion: 'Anniversary',
    celebrationDetails: 'Window table if possible, celebrating 5 years.',
    seatingPreference: 'Window',
    dietaryRequirements: '1 guest dairy-free',
    specialRequests: 'Would love a quiet corner away from the kitchen pass.',
    status: 'Confirmed',
    adminMessage: 'Confirmed at Corner Window Table 4. Our pastry kitchen has noted your anniversary.',
    adminNotes: 'VIP returning guest — prepare complimentary plum aperitif.',
    statusHistory: [
      { status: 'Pending Review', note: 'Inquiry submitted by guest.', updatedBy: 'Guest' },
      { status: 'Confirmed', note: 'Confirmed window table 4.', updatedBy: 'Elena Vance' },
    ],
  },
  {
    referenceId: 'US-2026-M4P81Q',
    customerName: 'Rohan Deshmukh',
    phone: '+91 98201 44192',
    email: 'marcus.h@ateliermail.com',
    reservationDate: dateOffset(1),
    preferredTime: '20:00',
    guestCount: 8,
    occasion: 'Birthday',
    celebrationDetails: '30th birthday dinner — bringing a small cake.',
    seatingPreference: 'Indoor',
    dietaryRequirements: '2 vegetarians, 1 severe nut allergy',
    specialRequests: 'Long communal table preferred.',
    status: 'Pending Review',
    adminMessage: '',
    adminNotes: 'Check main salon table 12 availability before confirming.',
    statusHistory: [
      { status: 'Pending Review', note: 'Inquiry submitted by guest.', updatedBy: 'Guest' },
    ],
  },
  {
    referenceId: 'US-2026-R9T35B',
    customerName: 'Ananya Rao',
    phone: '+91 98112 77174',
    email: 'sora@takahashidesign.jp',
    reservationDate: dateOffset(2),
    preferredTime: '18:30',
    guestCount: 2,
    occasion: 'Casual dining',
    seatingPreference: 'Quiet area',
    dietaryRequirements: 'Vegan',
    specialRequests: 'Interested in the seasonal plant-based tasting options.',
    status: 'Modification Requested',
    adminMessage: 'We have received your shift request to 19:00 and are checking quiet booths.',
    modificationRequests: [
      {
        requestedDate: dateOffset(2),
        requestedTime: '19:00',
        requestedGuestCount: 3,
        requestedSeatingPreference: 'Quiet area',
        requestedSpecialRequests: 'A third friend is joining us.',
        reason: 'Friend flying in early.',
        status: 'Pending',
      },
    ],
    statusHistory: [
      { status: 'Pending Review', note: 'Inquiry submitted by guest.', updatedBy: 'Guest' },
      { status: 'Confirmed', note: 'Confirmed quiet booth.', updatedBy: 'Elena Vance' },
      { status: 'Modification Requested', note: 'Guest requested shift to 19:00 for 3 guests.', updatedBy: 'Guest' },
    ],
  },
  {
    referenceId: 'US-2026-K2W64N',
    customerName: 'Vikramaditya Menon',
    phone: '+91 98860 33123',
    email: 'j.mercer@northbridge.io',
    reservationDate: dateOffset(0),
    preferredTime: '20:30',
    guestCount: 6,
    occasion: 'Business dinner',
    seatingPreference: 'Quiet area',
    dietaryRequirements: '',
    specialRequests: 'Acoustic privacy appreciated.',
    status: 'Pending Review',
    statusHistory: [
      { status: 'Pending Review', note: 'Inquiry submitted by guest.', updatedBy: 'Guest' },
    ],
  },
  {
    referenceId: 'US-2026-V8C19D',
    customerName: 'Priya Nair',
    phone: '+91 99001 66166',
    email: 'priya@nairstudio.org',
    reservationDate: dateOffset(-3),
    preferredTime: '19:00',
    guestCount: 4,
    occasion: 'Family gathering',
    seatingPreference: 'Outdoor',
    dietaryRequirements: 'No shellfish',
    specialRequests: '',
    status: 'Completed',
    adminMessage: 'Thank you for dining with us.',
    statusHistory: [
      { status: 'Pending Review', note: 'Inquiry submitted by guest.', updatedBy: 'Guest' },
      { status: 'Confirmed', note: 'Garden courtyard table 2.', updatedBy: 'Elena Vance' },
      { status: 'Completed', note: 'Guest seated and service completed.', updatedBy: 'Elena Vance' },
    ],
  },
  {
    referenceId: 'US-2026-L5H47Z',
    customerName: 'Kabir Malhotra',
    phone: '+91 97400 11919',
    email: 'theo@castellano.co',
    reservationDate: dateOffset(3),
    preferredTime: '21:00',
    guestCount: 2,
    occasion: 'Casual dining',
    seatingPreference: 'No preference',
    dietaryRequirements: '',
    specialRequests: '',
    status: 'Cancelled',
    cancellationRequest: {
      requested: true,
      reason: 'Travel schedule shifted to next weekend.',
      requestedAt: new Date(),
    },
    statusHistory: [
      { status: 'Pending Review', note: 'Inquiry submitted by guest.', updatedBy: 'Guest' },
      { status: 'Cancelled', note: 'Cancelled by guest.', updatedBy: 'Guest' },
    ],
  },
];

const run = async () => {
  await connectDB();

  // Admin
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@urbanspoon.studio').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'UrbanSpoonAdmin!2026';
  let admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    admin = await Admin.create({
      name: process.env.ADMIN_NAME || 'Elena Vance',
      email: adminEmail,
      password: adminPassword,
      role: 'superadmin',
    });
  }

  // Settings
  await RestaurantSettings.getSettings();

  // Menu
  await MenuItem.deleteMany({});
  await MenuItem.insertMany(SEED_MENU);

  // Reviews
  await Review.deleteMany({});
  await Review.insertMany(SEED_REVIEWS);

  // Reservations
  await Reservation.deleteMany({});
  const insertedReservations = await Reservation.insertMany(SEED_RESERVATIONS);

  // Newsletter
  await Newsletter.deleteMany({});
  await Newsletter.insertMany([
    { email: 'nadia@sterlingstudio.co', status: 'active' },
    { email: 'sora@takahashidesign.jp', status: 'active' },
  ]);

  // Activity Log
  await ActivityLog.deleteMany({});
  await ActivityLog.create({
    adminId: admin._id,
    adminName: admin.name,
    action: 'DATABASE_SEEDED',
    reservationId: insertedReservations[0]._id,
    referenceId: insertedReservations[0].referenceId,
    details: 'Initialized Urban Spoon menu, sample reviews, capacity settings, and demo reservations.',
  });

  console.log('Seed complete.');
  console.log(`Admin Login -> Email: ${adminEmail} | Password: ${adminPassword}`);
  console.log('Demo Tracking IDs:');
  console.log('  - US-2026-A7K92X (Verification: nadia@sterlingstudio.co) [Confirmed]');
  console.log('  - US-2026-M4P81Q (Verification: marcus.h@ateliermail.com) [Pending Review]');
  console.log('  - US-2026-R9T35B (Verification: sora@takahashidesign.jp) [Modification Requested]');
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
