/**
 * In-memory + localStorage demo store. Backs the demo axios adapter so the
 * whole app works without a server. Seller-created listings and admin actions
 * persist across reloads (until you clear the "uf_demo_*" localStorage keys).
 */
import { DEMO_CARS, DEMO_PARTS, DEMO_USERS, DEFAULT_HERO_IMAGES } from "@/lib/demoData";

const KEYS = {
  cars: "uf_demo_cars",
  parts: "uf_demo_parts",
  users: "uf_demo_users",
  hero: "uf_demo_hero",
  profiles: "uf_demo_profiles",
  sales: "uf_demo_sales",
};

// Sample sales for the demo seller, spread across recent days/months so the
// daily & monthly reports look populated on first load.
function buildDefaultSales() {
  const now = new Date();
  const day = (offset) => {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    return d.toISOString();
  };
  return [
    { _id: "sale-1", sellerId: "demo-seller", itemType: "car", itemName: "Honda Civic 2020", buyer: "Ali Khan", amount: 19500, date: day(0) },
    { _id: "sale-2", sellerId: "demo-seller", itemType: "part", itemName: "Brembo Front Brake Pads", buyer: "Sara", amount: 120, date: day(0) },
    { _id: "sale-3", sellerId: "demo-seller", itemType: "car", itemName: "Toyota Corolla 2022", buyer: "John D", amount: 21000, date: day(2) },
    { _id: "sale-4", sellerId: "demo-seller", itemType: "part", itemName: "Bosch Spark Plugs", buyer: "Mike", amount: 35, date: day(5) },
    { _id: "sale-5", sellerId: "demo-seller", itemType: "car", itemName: "Mercedes-Benz C200", buyer: "Fatima", amount: 36000, date: day(12) },
    { _id: "sale-6", sellerId: "demo-seller", itemType: "part", itemName: "KYB Shock Absorbers", buyer: "Bilal", amount: 150, date: day(22) },
    { _id: "sale-7", sellerId: "demo-seller", itemType: "car", itemName: "Ford Mustang GT 2021", buyer: "David", amount: 38000, date: day(36) },
    { _id: "sale-8", sellerId: "demo-seller", itemType: "part", itemName: "Continental Tyres (Set of 4)", buyer: "Zara", amount: 340, date: day(48) },
  ];
}

// Seed seller profiles (keyed by user id).
const DEFAULT_PROFILES = {
  "demo-seller": {
    shopName: "Demo Seller Autos",
    phone: "+27 82 000 0000",
    location: "Durban, South Africa",
    about: "Trusted dealer of quality new & used cars and genuine spare parts.",
  },
};
const PAGE_SIZE = 9;

function read(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore corrupt data, reseed */
  }
  localStorage.setItem(key, JSON.stringify(seed));
  return JSON.parse(JSON.stringify(seed));
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

const db = {
  cars: () => read(KEYS.cars, DEMO_CARS),
  parts: () => read(KEYS.parts, DEMO_PARTS),
  users: () => read(KEYS.users, DEMO_USERS),
  hero: () => read(KEYS.hero, DEFAULT_HERO_IMAGES),
  profiles: () => read(KEYS.profiles, DEFAULT_PROFILES),
  sales: () => read(KEYS.sales, buildDefaultSales()),
  saveCars: (v) => write(KEYS.cars, v),
  saveParts: (v) => write(KEYS.parts, v),
  saveUsers: (v) => write(KEYS.users, v),
  saveHero: (v) => write(KEYS.hero, v),
  saveProfiles: (v) => write(KEYS.profiles, v),
  saveSales: (v) => write(KEYS.sales, v),
};

/** Reset the demo data back to the original seed. */
export function resetDemo() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

const genId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
const num = (v) => (v === "" || v == null ? undefined : Number(v));

/** Shared list filtering / sorting / pagination for cars & parts. */
function queryList(items, params, textFields) {
  let out = [...items];
  const q = (params.search || "").toLowerCase().trim();
  if (q) {
    out = out.filter((it) =>
      textFields.some((f) => String(it[f] || "").toLowerCase().includes(q))
    );
  }
  if (params.brand) out = out.filter((it) => it.brand === params.brand);
  if (params.category) out = out.filter((it) => it.category === params.category);
  if (params.condition) out = out.filter((it) => it.condition === params.condition);
  if (params.fuelType) out = out.filter((it) => it.fuelType === params.fuelType);
  if (num(params.minPrice) != null) out = out.filter((it) => it.price >= num(params.minPrice));
  if (num(params.maxPrice) != null) out = out.filter((it) => it.price <= num(params.maxPrice));
  if (num(params.minYear) != null) out = out.filter((it) => (it.year || 0) >= num(params.minYear));

  const sort = params.sort || "newest";
  out.sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    if (sort === "year_desc") return (b.year || 0) - (a.year || 0);
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0); // newest
  });

  const total = out.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(params.page || 1)), pages);
  const start = (page - 1) * PAGE_SIZE;
  return { items: out.slice(start, start + PAGE_SIZE), page, pages, total };
}

/** Build a listing object from parsed FormData fields. */
function buildListing(type, fields, currentUser) {
  const label = type === "cars" ? fields.title : fields.name;
  const placeholder = {
    url: `https://placehold.co/800x600/0f172a/f59e0b?text=${encodeURIComponent(label || "Listing")}`,
  };
  const seller = currentUser
    ? { _id: currentUser._id, name: currentUser.name, email: currentUser.email }
    : { _id: "demo-seller", name: "Demo Seller", email: "seller@demo.com" };

  const base = {
    price: num(fields.price) || 0,
    condition: fields.condition || "used",
    description: fields.description || "",
    images: [placeholder],
    featured: false,
    sellerId: seller,
    createdAt: new Date().toISOString(),
  };

  if (type === "cars") {
    return {
      ...base, _id: genId("car"),
      title: fields.title, brand: fields.brand, model: fields.model,
      year: num(fields.year) || new Date().getFullYear(),
      mileage: num(fields.mileage) || 0,
      fuelType: fields.fuelType || "petrol",
      transmission: fields.transmission || "automatic",
    };
  }
  return {
    ...base, _id: genId("part"),
    name: fields.name, category: fields.category, brand: fields.brand,
    stock: num(fields.stock) || 0,
    compatibleModels: (fields.compatibleModels || "")
      .split(",").map((s) => s.trim()).filter(Boolean),
  };
}

export const store = {
  // ---- Public listing queries ----
  listCars: (params) => queryList(db.cars(), params, ["title", "brand", "model"]),
  listParts: (params) => queryList(db.parts(), params, ["name", "brand", "category"]),
  featuredCars: (limit = 4) => db.cars().filter((c) => c.featured).slice(0, limit),
  featuredParts: (limit = 4) => db.parts().filter((p) => p.featured).slice(0, limit),
  carById: (id) => db.cars().find((c) => c._id === id),
  partById: (id) => db.parts().find((p) => p._id === id),

  // ---- Seller ("mine") ----
  myCars: (userId) => db.cars().filter((c) => c.sellerId?._id === userId),
  myParts: (userId) => db.parts().filter((p) => p.sellerId?._id === userId),

  // ---- Create / update / delete ----
  createListing(type, fields, currentUser) {
    const item = buildListing(type, fields, currentUser);
    if (type === "cars") db.saveCars([item, ...db.cars()]);
    else db.saveParts([item, ...db.parts()]);
    return item;
  },
  updateListing(type, id, fields) {
    const key = type === "cars" ? "cars" : "parts";
    const list = key === "cars" ? db.cars() : db.parts();
    const idx = list.findIndex((it) => it._id === id);
    if (idx === -1) return null;
    const patch = { ...fields };
    if (patch.price != null) patch.price = num(patch.price) || 0;
    if (type === "cars") {
      if (patch.year != null) patch.year = num(patch.year);
      if (patch.mileage != null) patch.mileage = num(patch.mileage);
    } else {
      if (patch.stock != null) patch.stock = num(patch.stock);
      if (typeof patch.compatibleModels === "string") {
        patch.compatibleModels = patch.compatibleModels.split(",").map((s) => s.trim()).filter(Boolean);
      }
    }
    list[idx] = { ...list[idx], ...patch };
    key === "cars" ? db.saveCars(list) : db.saveParts(list);
    return list[idx];
  },
  deleteListing(type, id) {
    if (type === "cars") db.saveCars(db.cars().filter((c) => c._id !== id));
    else db.saveParts(db.parts().filter((p) => p._id !== id));
    return { message: "Deleted" };
  },

  // ---- Admin ----
  stats: () => ({ users: db.users().length, cars: db.cars().length, parts: db.parts().length }),
  allUsers: () => db.users(),
  allCars: () => [...db.cars()].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
  allParts: () => [...db.parts()].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
  changeUserRole(id, role) {
    const users = db.users();
    const u = users.find((x) => x._id === id);
    if (u) u.role = role;
    db.saveUsers(users);
    return u;
  },
  deleteUser(id) {
    db.saveUsers(db.users().filter((u) => u._id !== id));
    // also remove their listings, like the real backend
    db.saveCars(db.cars().filter((c) => c.sellerId?._id !== id));
    db.saveParts(db.parts().filter((p) => p.sellerId?._id !== id));
    return { message: "User removed" };
  },
  // ---- Sales ----
  getSales: (sellerId) =>
    db.sales()
      .filter((s) => !sellerId || s.sellerId === sellerId)
      .sort((a, b) => new Date(b.date) - new Date(a.date)),
  addSale(sale) {
    const item = { _id: genId("sale"), date: new Date().toISOString(), ...sale };
    db.saveSales([item, ...db.sales()]);
    return item;
  },

  // ---- Seller profiles ----
  getProfile: (userId) => db.profiles()[userId] || null,
  saveProfile(userId, data) {
    const all = db.profiles();
    all[userId] = { ...(all[userId] || {}), ...data };
    db.saveProfiles(all);
    return all[userId];
  },

  // ---- Hero slideshow images (admin-managed) ----
  heroImages: () => db.hero(),
  addHeroImage(url) {
    const trimmed = (url || "").trim();
    if (!trimmed) return db.hero();
    const list = db.hero();
    if (list.includes(trimmed)) return list; // no duplicates
    return db.saveHero([...list, trimmed]);
  },
  removeHeroImage(url) {
    return db.saveHero(db.hero().filter((u) => u !== url));
  },

  /** Ensure a logged-in demo user exists in the users list (for admin view). */
  ensureUser(user) {
    if (!user?._id) return;
    const users = db.users();
    if (!users.some((u) => u._id === user._id)) {
      db.saveUsers([...users, { _id: user._id, name: user.name, email: user.email, role: user.role }]);
    }
  },
};
