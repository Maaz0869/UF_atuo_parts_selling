import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    brand: { type: String, required: true, trim: true, index: true },
    model: { type: String, required: true, trim: true },
    year: {
      type: Number,
      required: true,
      min: 1900,
      max: new Date().getFullYear() + 1,
    },
    price: { type: Number, required: true, min: 0 },
    condition: {
      type: String,
      enum: ["new", "used"],
      required: true,
    },
    mileage: { type: Number, default: 0, min: 0 }, // in km
    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "electric", "hybrid", "other"],
      default: "petrol",
    },
    transmission: {
      type: String,
      enum: ["manual", "automatic"],
      default: "automatic",
    },
    description: { type: String, default: "" },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true }, // Cloudinary public_id for deletion
      },
    ],
    featured: { type: Boolean, default: false },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Text index to power the search bar (title/brand/model)
carSchema.index({ title: "text", brand: "text", model: "text" });

const Car = mongoose.model("Car", carSchema);
export default Car;
