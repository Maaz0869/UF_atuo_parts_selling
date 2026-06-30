import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import Car from "../models/Car.js";
import Part from "../models/Part.js";
import { deleteImages } from "../middleware/upload.js";

/**
 * @desc    Dashboard stats (counts)
 * @route   GET /api/admin/stats
 * @access  Private (admin)
 */
export const getStats = asyncHandler(async (req, res) => {
  const [users, cars, parts] = await Promise.all([
    User.countDocuments(),
    Car.countDocuments(),
    Part.countDocuments(),
  ]);
  res.json({ users, cars, parts });
});

/**
 * @desc    List all users
 * @route   GET /api/admin/users
 * @access  Private (admin)
 */
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

/**
 * @desc    Update a user's role
 * @route   PUT /api/admin/users/:id/role
 * @access  Private (admin)
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["buyer", "seller", "admin"].includes(role)) {
    res.status(400);
    throw new Error("Invalid role");
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  user.role = role;
  await user.save();
  res.json({ _id: user._id, name: user.name, email: user.email, role: user.role });
});

/**
 * @desc    Delete a user (and their listings)
 * @route   DELETE /api/admin/users/:id
 * @access  Private (admin)
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error("You cannot delete your own admin account");
  }

  // Clean up the user's listings + their images
  const [cars, parts] = await Promise.all([
    Car.find({ sellerId: user._id }),
    Part.find({ sellerId: user._id }),
  ]);
  await Promise.all([
    ...cars.map((c) => deleteImages(c.images)),
    ...parts.map((p) => deleteImages(p.images)),
  ]);
  await Promise.all([
    Car.deleteMany({ sellerId: user._id }),
    Part.deleteMany({ sellerId: user._id }),
    user.deleteOne(),
  ]);

  res.json({ message: "User and their listings removed" });
});

/**
 * @desc    List every car (admin view)
 * @route   GET /api/admin/cars
 * @access  Private (admin)
 */
export const getAllCars = asyncHandler(async (req, res) => {
  const cars = await Car.find().sort({ createdAt: -1 }).populate("sellerId", "name email");
  res.json(cars);
});

/**
 * @desc    List every part (admin view)
 * @route   GET /api/admin/parts
 * @access  Private (admin)
 */
export const getAllParts = asyncHandler(async (req, res) => {
  const parts = await Part.find().sort({ createdAt: -1 }).populate("sellerId", "name email");
  res.json(parts);
});
