import asyncHandler from "express-async-handler";
import Car from "../models/Car.js";
import { uploadImages, deleteImages } from "../middleware/upload.js";

/**
 * Build a Mongo filter object from query params.
 */
const buildCarFilter = (query) => {
  const { brand, condition, fuelType, transmission, minPrice, maxPrice, minYear, maxYear, search } = query;
  const filter = {};

  if (brand) filter.brand = new RegExp(`^${brand}$`, "i");
  if (condition) filter.condition = condition;
  if (fuelType) filter.fuelType = fuelType;
  if (transmission) filter.transmission = transmission;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (minYear || maxYear) {
    filter.year = {};
    if (minYear) filter.year.$gte = Number(minYear);
    if (maxYear) filter.year.$lte = Number(maxYear);
  }

  // Free-text search across title/brand/model (case-insensitive)
  if (search) {
    const rx = new RegExp(search, "i");
    filter.$or = [{ title: rx }, { brand: rx }, { model: rx }];
  }

  return filter;
};

/**
 * @desc    Get all cars (with filters, search, pagination, sorting)
 * @route   GET /api/cars
 * @access  Public
 */
export const getCars = asyncHandler(async (req, res) => {
  const filter = buildCarFilter(req.query);

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 12);
  const skip = (page - 1) * limit;

  // sort: newest | price_asc | price_desc | year_desc
  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    year_desc: { year: -1 },
  };
  const sort = sortMap[req.query.sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    Car.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("sellerId", "name email"),
    Car.countDocuments(filter),
  ]);

  res.json({
    items,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

/**
 * @desc    Get featured cars (for the home page)
 * @route   GET /api/cars/featured
 * @access  Public
 */
export const getFeaturedCars = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Number(req.query.limit) || 6);
  // Prefer flagged featured; fall back to newest if none flagged
  let cars = await Car.find({ featured: true }).sort({ createdAt: -1 }).limit(limit);
  if (cars.length === 0) {
    cars = await Car.find().sort({ createdAt: -1 }).limit(limit);
  }
  res.json(cars);
});

/**
 * @desc    Get a single car by id
 * @route   GET /api/cars/:id
 * @access  Public
 */
export const getCarById = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id).populate("sellerId", "name email");
  if (!car) {
    res.status(404);
    throw new Error("Car not found");
  }
  res.json(car);
});

/**
 * @desc    Create a new car listing
 * @route   POST /api/cars
 * @access  Private (seller/admin)
 */
export const createCar = asyncHandler(async (req, res) => {
  const images = await uploadImages(req.files, "uf-auto/cars");

  const car = await Car.create({
    ...req.body,
    images,
    sellerId: req.user._id,
  });

  res.status(201).json(car);
});

/**
 * Ensure the requester owns the listing or is an admin.
 */
const assertOwnerOrAdmin = (doc, user, res) => {
  const isOwner = doc.sellerId.toString() === user._id.toString();
  if (!isOwner && user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to modify this listing");
  }
};

/**
 * @desc    Update a car listing
 * @route   PUT /api/cars/:id
 * @access  Private (owner/admin)
 */
export const updateCar = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) {
    res.status(404);
    throw new Error("Car not found");
  }
  assertOwnerOrAdmin(car, req.user, res);

  // Append any newly uploaded images
  if (req.files && req.files.length) {
    const newImages = await uploadImages(req.files, "uf-auto/cars");
    car.images.push(...newImages);
  }

  // Whitelisted updatable fields
  const fields = [
    "title", "brand", "model", "year", "price", "condition",
    "mileage", "fuelType", "transmission", "description", "featured",
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) car[f] = req.body[f];
  });

  const updated = await car.save();
  res.json(updated);
});

/**
 * @desc    Delete a car listing
 * @route   DELETE /api/cars/:id
 * @access  Private (owner/admin)
 */
export const deleteCar = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) {
    res.status(404);
    throw new Error("Car not found");
  }
  assertOwnerOrAdmin(car, req.user, res);

  await deleteImages(car.images);
  await car.deleteOne();

  res.json({ message: "Car removed" });
});

/**
 * @desc    Get listings owned by the logged-in seller
 * @route   GET /api/cars/mine/list
 * @access  Private (seller/admin)
 */
export const getMyCars = asyncHandler(async (req, res) => {
  const cars = await Car.find({ sellerId: req.user._id }).sort({ createdAt: -1 });
  res.json(cars);
});
