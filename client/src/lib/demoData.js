/**
 * Seed data for DEMO mode (no backend). Mirrors the shape returned by the
 * Express API so every page works unchanged. Real photos come from Unsplash;
 * if any fail to load the UI falls back to a branded placeholder (see the
 * image components' onError handler).
 */

// Stable Unsplash CDN photos (car + parts). Sized down for the grid.
const u = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=60`;

// Larger version for the hero slideshow.
const hero = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=70`;

/** Default hero slideshow images (admin can add/remove more at runtime). */
export const DEFAULT_HERO_IMAGES = [
  "/hero-uf-cars.webp",
  hero("1503376780353-7e6692767b70"),
  hero("1552519507-da3b142c6e3d"),
  hero("1590362891991-f776e747a588"),
  hero("1560958089-b8a1929cea89"),
  hero("1584345604476-8ec5e12e42dd"),
  hero("1606664515524-ed2f786a0bd6"),
  hero("1555215695-3004980ad54e"),
  hero("1618843479313-40f8afb4b4d8"),
  hero("1544636331-e26879cd4d9b"),
];

/** Demo seller — listings belong to this account so the seller dashboard
 *  shows them when you log in as seller@demo.com (id "demo-seller"). */
export const DEMO_SELLER = { _id: "demo-seller", name: "Demo Seller", email: "seller@demo.com" };
export const DEMO_SELLER2 = { _id: "demo-seller2", name: "AutoHub Motors", email: "autohub@demo.com" };

export const DEMO_USERS = [
  { _id: "demo-admin", name: "UF Admin", email: "admin@demo.com", role: "admin" },
  { _id: "demo-seller", name: "Demo Seller", email: "seller@demo.com", role: "seller" },
  { _id: "demo-seller2", name: "AutoHub Motors", email: "autohub@demo.com", role: "seller" },
  { _id: "demo-buyer", name: "Sara Buyer", email: "buyer@demo.com", role: "buyer" },
  { _id: "demo-buyer2", name: "Ali Khan", email: "ali@demo.com", role: "buyer" },
];

export const DEMO_CARS = [
  {
    _id: "car-1", title: "Toyota Corolla 2022 — Low Mileage",
    brand: "Toyota", model: "Corolla", year: 2022, price: 21000,
    condition: "used", mileage: 18000, fuelType: "petrol", transmission: "automatic",
    description: "Single owner, full service history, excellent condition. Non-accidental with fresh tyres and recent service.",
    images: [{ url: u("1590362891991-f776e747a588") }, { url: u("1605559424843-9e4c228bf1c2") }],
    featured: true, sellerId: DEMO_SELLER, createdAt: "2024-05-01",
  },
  {
    _id: "car-2", title: "Tesla Model 3 2023 — Long Range",
    brand: "Tesla", model: "Model 3", year: 2023, price: 42000,
    condition: "new", mileage: 0, fuelType: "electric", transmission: "automatic",
    description: "Brand new, long range battery (~560 km), Autopilot included, premium white interior.",
    images: [{ url: u("1560958089-b8a1929cea89") }, { url: u("1536700503339-1e4b06520771") }],
    featured: true, sellerId: DEMO_SELLER, createdAt: "2024-05-10",
  },
  {
    _id: "car-3", title: "Ford Mustang GT 2021",
    brand: "Ford", model: "Mustang", year: 2021, price: 38000,
    condition: "used", mileage: 25000, fuelType: "petrol", transmission: "manual",
    description: "5.0L V8, premium sound, performance package, launch control. A head-turner.",
    images: [{ url: u("1584345604476-8ec5e12e42dd") }, { url: u("1594502184342-2e12f877aa73") }],
    featured: true, sellerId: DEMO_SELLER2, createdAt: "2024-04-20",
  },
  {
    _id: "car-4", title: "Honda Civic 2020 — Reliable Daily",
    brand: "Honda", model: "Civic", year: 2020, price: 19500,
    condition: "used", mileage: 32000, fuelType: "petrol", transmission: "automatic",
    description: "Reliable daily driver, great fuel economy, well maintained with records.",
    images: [{ url: u("1606664515524-ed2f786a0bd6") }],
    featured: true, sellerId: DEMO_SELLER, createdAt: "2024-03-15",
  },
  {
    _id: "car-5", title: "BMW 3 Series 2019 — M Sport",
    brand: "BMW", model: "330i", year: 2019, price: 29500,
    condition: "used", mileage: 41000, fuelType: "petrol", transmission: "automatic",
    description: "M Sport package, red leather, heads-up display, sunroof. Drives like new.",
    images: [{ url: u("1555215695-3004980ad54e") }, { url: u("1553440569-bcc63803a83d") }],
    featured: false, sellerId: DEMO_SELLER2, createdAt: "2024-02-11",
  },
  {
    _id: "car-6", title: "Mercedes-Benz C200 2021",
    brand: "Mercedes", model: "C200", year: 2021, price: 36000,
    condition: "used", mileage: 22000, fuelType: "petrol", transmission: "automatic",
    description: "AMG line, ambient lighting, 360 camera, burmester sound system.",
    images: [{ url: u("1618843479313-40f8afb4b4d8") }],
    featured: false, sellerId: DEMO_SELLER, createdAt: "2024-06-01",
  },
  {
    _id: "car-7", title: "Nissan GT-R 2018 — Track Ready",
    brand: "Nissan", model: "GT-R", year: 2018, price: 89000,
    condition: "used", mileage: 15000, fuelType: "petrol", transmission: "automatic",
    description: "Twin-turbo V6, Nismo exhaust, meticulously maintained. Godzilla lives.",
    images: [{ url: u("1544636331-e26879cd4d9b") }],
    featured: true, sellerId: DEMO_SELLER2, createdAt: "2024-06-18",
  },
  {
    _id: "car-8", title: "Hyundai Tucson 2022 — Family SUV",
    brand: "Hyundai", model: "Tucson", year: 2022, price: 27000,
    condition: "new", mileage: 5000, fuelType: "hybrid", transmission: "automatic",
    description: "Spacious hybrid SUV, panoramic roof, lane assist, wireless charging.",
    images: [{ url: u("1633708998710-c8a02f0da5d5") }],
    featured: false, sellerId: DEMO_SELLER, createdAt: "2024-06-25",
  },
];

export const DEMO_PARTS = [
  {
    _id: "part-1", name: "Brembo Front Brake Pads", category: "Brakes", brand: "Brembo",
    compatibleModels: ["BMW 3 Series 2015-2021", "BMW 4 Series 2017-2022"],
    price: 120, condition: "new", stock: 25,
    description: "High-performance ceramic brake pads, low dust, quiet braking.",
    images: [{ url: u("1486262715619-67b85e0b08d3") }],
    featured: true, sellerId: DEMO_SELLER, createdAt: "2024-05-02",
  },
  {
    _id: "part-2", name: "Bosch Spark Plugs (Set of 4)", category: "Engine", brand: "Bosch",
    compatibleModels: ["Toyota Corolla 2014-2022", "Honda Civic 2016-2021"],
    price: 35, condition: "new", stock: 100,
    description: "Iridium spark plugs for smooth ignition and better fuel economy.",
    images: [{ url: u("1607860108855-64acf2078ed9") }],
    featured: true, sellerId: DEMO_SELLER, createdAt: "2024-05-05",
  },
  {
    _id: "part-3", name: "Denso Alternator — Toyota", category: "Electrical", brand: "Denso",
    compatibleModels: ["Toyota Camry 2012-2017"],
    price: 80, condition: "used", stock: 3,
    description: "Tested working alternator, 90-day warranty, OEM quality.",
    images: [{ url: u("1621905251189-08b45d6a269e") }],
    featured: true, sellerId: DEMO_SELLER2, createdAt: "2024-04-28",
  },
  {
    _id: "part-4", name: "KYB Shock Absorbers (Pair)", category: "Suspension", brand: "KYB",
    compatibleModels: ["Honda Accord 2013-2017"],
    price: 150, condition: "new", stock: 12,
    description: "OEM replacement shocks for a smooth, controlled ride.",
    images: [{ url: u("1487754180451-c456f719a1fc") }],
    featured: false, sellerId: DEMO_SELLER, createdAt: "2024-03-30",
  },
  {
    _id: "part-5", name: "Continental Tyres 205/55 R16 (Set of 4)", category: "Tyres", brand: "Continental",
    compatibleModels: ["Most sedans 16-inch rims"],
    price: 340, condition: "new", stock: 20,
    description: "Premium all-season tyres, excellent grip and long tread life.",
    images: [{ url: u("1449965408869-eaa3f722e40d") }],
    featured: true, sellerId: DEMO_SELLER2, createdAt: "2024-06-05",
  },
  {
    _id: "part-6", name: "Varta Car Battery 12V 60Ah", category: "Electrical", brand: "Varta",
    compatibleModels: ["Universal fit — most petrol cars"],
    price: 95, condition: "new", stock: 30,
    description: "Maintenance-free battery, high cold-cranking amps, 3-year warranty.",
    images: [{ url: u("1620714223084-8fcacc6dfd8d") }],
    featured: false, sellerId: DEMO_SELLER, createdAt: "2024-06-12",
  },
  {
    _id: "part-7", name: "LED Headlight Assembly (Pair)", category: "Body", brand: "Valeo",
    compatibleModels: ["Honda Civic 2016-2021"],
    price: 210, condition: "new", stock: 8,
    description: "Plug-and-play LED headlights, projector lens, DRL included.",
    images: [{ url: u("1591637333184-19aa84b3e01f") }],
    featured: false, sellerId: DEMO_SELLER2, createdAt: "2024-06-20",
  },
  {
    _id: "part-8", name: "Mann Oil Filter (Pack of 3)", category: "Engine", brand: "Mann",
    compatibleModels: ["Toyota Corolla 2014-2022", "Toyota Camry 2012-2020"],
    price: 28, condition: "new", stock: 60,
    description: "Genuine Mann oil filters — protect your engine every service.",
    images: [{ url: u("1635784063388-1ff609e5b9f6") }],
    featured: false, sellerId: DEMO_SELLER, createdAt: "2024-06-22",
  },
];
