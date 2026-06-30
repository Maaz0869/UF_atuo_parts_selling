import asyncHandler from "express-async-handler";
import Part from "../models/Part.js";
import { uploadImages, deleteImages } from "../middleware/upload.js";

/**
 * Build a Mongo filter object from query params.
 */
const buildPartFilter = (query) => {
  const { category, brand, condition, minPrice, maxPrice, search } = query;
  const filter = {};

  if (category) filter.category = new RegExp(`^${category}$`, "i");
  if (brand) filter.brand = new RegExp(`^${brand}$`, "i");
  if (condition) filter.condition = condition;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (search) {
    const rx = new RegExp(search, "i");
    filter.$or = [{ name: rx }, { brand: rx }, { category: rx }];
  }

  return filter;
};

/**
 * @desc    Get all parts (filters, search, pagination, sorting)
 * @route   GET /api/parts
 * @access  Public
 */
export const getParts = asyncHandler(async (req, res) => {
  const filter = buildPartFilter(req.query);

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 12);
  const skip = (page - 1) * limit;

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
  };
  const sort = sortMap[req.query.sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    Part.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("sellerId", "name email"),
    Part.countDocuments(filter),
  ]);

  res.json({
    items,
    page,
    pages: Math.ceil(total / limit),
    total,
  });
});

/**
 * @desc    Get featured parts (home page)
 * @route   GET /api/parts/featured
 * @access  Public
 */
export const getFeaturedParts = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Number(req.query.limit) || 6);
  let parts = await Part.find({ featured: true }).sort({ createdAt: -1 }).limit(limit);
  if (parts.length === 0) {
    parts = await Part.find().sort({ createdAt: -1 }).limit(limit);
  }
  res.json(parts);
});

/**
 * @desc    Get a single part
 * @route   GET /api/parts/:id
 * @access  Public
 */
export const getPartById = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id).populate("sellerId", "name email");
  if (!part) {
    res.status(404);
    throw new Error("Part not found");
  }
  res.json(part);
});

/**
 * compatibleModels arrives from multipart forms as a comma-separated
 * string (or array). Normalise to a trimmed array.
 */
const normalizeModels = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean);
  return String(value)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

/**
 * @desc    Create a new part listing
 * @route   POST /api/parts
 * @access  Private (seller/admin)
 */
export const createPart = asyncHandler(async (req, res) => {
  const images = await uploadImages(req.files, "uf-auto/parts");

  const part = await Part.create({
    ...req.body,
    compatibleModels: normalizeModels(req.body.compatibleModels),
    images,
    sellerId: req.user._id,
  });

  res.status(201).json(part);
});

const assertOwnerOrAdmin = (doc, user, res) => {
  const isOwner = doc.sellerId.toString() === user._id.toString();
  if (!isOwner && user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to modify this listing");
  }
};

/**
 * @desc    Update a part listing
 * @route   PUT /api/parts/:id
 * @access  Private (owner/admin)
 */
export const updatePart = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id);
  if (!part) {
    res.status(404);
    throw new Error("Part not found");
  }
  assertOwnerOrAdmin(part, req.user, res);

  if (req.files && req.files.length) {
    const newImages = await uploadImages(req.files, "uf-auto/parts");
    part.images.push(...newImages);
  }

  const fields = ["name", "category", "brand", "price", "condition", "stock", "description", "featured"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) part[f] = req.body[f];
  });

  if (req.body.compatibleModels !== undefined) {
    part.compatibleModels = normalizeModels(req.body.compatibleModels);
  }

  const updated = await part.save();
  res.json(updated);
});

/**
 * @desc    Delete a part listing
 * @route   DELETE /api/parts/:id
 * @access  Private (owner/admin)
 */
export const deletePart = asyncHandler(async (req, res) => {
  const part = await Part.findById(req.params.id);
  if (!part) {
    res.status(404);
    throw new Error("Part not found");
  }
  assertOwnerOrAdmin(part, req.user, res);

  await deleteImages(part.images);
  await part.deleteOne();

  res.json({ message: "Part removed" });
});

/**
 * @desc    Get listings owned by the logged-in seller
 * @route   GET /api/parts/mine/list
 * @access  Private (seller/admin)
 */
export const getMyParts = asyncHandler(async (req, res) => {
  const parts = await Part.find({ sellerId: req.user._id }).sort({ createdAt: -1 });
  res.json(parts);
});
