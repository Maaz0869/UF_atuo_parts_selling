/**
 * Seed script — populates the database with an admin, a seller,
 * and a handful of sample cars and parts.
 *
 * Run with:  npm run seed
 */
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Car from "./models/Car.js";
import Part from "./models/Part.js";

dotenv.config();

const run = async () => {
  await connectDB();

  console.log("🧹 Clearing existing data...");
  await Promise.all([User.deleteMany({}), Car.deleteMany({}), Part.deleteMany({})]);

  console.log("👤 Creating users...");
  const admin = await User.create({
    name: "UF Admin",
    email: "admin@ufauto.com",
    password: "admin123",
    role: "admin",
  });
  const seller = await User.create({
    name: "Demo Seller",
    email: "seller@ufauto.com",
    password: "seller123",
    role: "seller",
  });

  const img = (label) => ({
    url: `https://placehold.co/800x600/1f2937/f59e0b?text=${encodeURIComponent(label)}`,
    publicId: `seed/${label.replace(/\s+/g, "-").toLowerCase()}`,
  });

  console.log("🚗 Creating cars...");
  await Car.insertMany([
    {
      title: "Toyota Corolla 2022 — Low Mileage",
      brand: "Toyota", model: "Corolla", year: 2022, price: 21000,
      condition: "used", mileage: 18000, fuelType: "petrol", transmission: "automatic",
      description: "Single owner, full service history, excellent condition.",
      images: [img("Toyota Corolla")], featured: true, sellerId: seller._id,
    },
    {
      title: "Tesla Model 3 2023 — Long Range",
      brand: "Tesla", model: "Model 3", year: 2023, price: 42000,
      condition: "new", mileage: 0, fuelType: "electric", transmission: "automatic",
      description: "Brand new, long range battery, autopilot included.",
      images: [img("Tesla Model 3")], featured: true, sellerId: seller._id,
    },
    {
      title: "Ford Mustang GT 2021",
      brand: "Ford", model: "Mustang", year: 2021, price: 38000,
      condition: "used", mileage: 25000, fuelType: "petrol", transmission: "manual",
      description: "5.0L V8, premium sound, performance package.",
      images: [img("Ford Mustang")], featured: true, sellerId: seller._id,
    },
    {
      title: "Honda Civic 2020",
      brand: "Honda", model: "Civic", year: 2020, price: 19500,
      condition: "used", mileage: 32000, fuelType: "petrol", transmission: "automatic",
      description: "Reliable daily driver, great fuel economy.",
      images: [img("Honda Civic")], sellerId: seller._id,
    },
  ]);

  console.log("🔧 Creating parts...");
  await Part.insertMany([
    {
      name: "Brembo Front Brake Pads", category: "Brakes", brand: "Brembo",
      compatibleModels: ["BMW 3 Series 2015-2021", "BMW 4 Series 2017-2022"],
      price: 120, condition: "new", stock: 25,
      description: "High-performance ceramic brake pads, low dust.",
      images: [img("Brake Pads")], featured: true, sellerId: seller._id,
    },
    {
      name: "Bosch Spark Plugs (Set of 4)", category: "Engine", brand: "Bosch",
      compatibleModels: ["Toyota Corolla 2014-2022", "Honda Civic 2016-2021"],
      price: 35, condition: "new", stock: 100,
      description: "Iridium spark plugs for smooth ignition.",
      images: [img("Spark Plugs")], featured: true, sellerId: seller._id,
    },
    {
      name: "Used Alternator — Toyota", category: "Electrical", brand: "Denso",
      compatibleModels: ["Toyota Camry 2012-2017"],
      price: 80, condition: "used", stock: 3,
      description: "Tested working alternator, 90-day warranty.",
      images: [img("Alternator")], featured: true, sellerId: seller._id,
    },
    {
      name: "KYB Shock Absorbers (Pair)", category: "Suspension", brand: "KYB",
      compatibleModels: ["Honda Accord 2013-2017"],
      price: 150, condition: "new", stock: 12,
      description: "OEM replacement shocks for a smooth ride.",
      images: [img("Shock Absorbers")], sellerId: seller._id,
    },
  ]);

  console.log("\n✅ Seed complete!");
  console.log("   Admin  → admin@ufauto.com / admin123");
  console.log("   Seller → seller@ufauto.com / seller123\n");
  process.exit(0);
};

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
