import mongoose from "mongoose";

const partSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
      // e.g. Engine, Brakes, Suspension, Electrical, Body, Interior, Tyres
    },
    brand: { type: String, required: true, trim: true, index: true },
    compatibleModels: [{ type: String, trim: true }], // e.g. ["Toyota Corolla 2015-2020"]
    price: { type: Number, required: true, min: 0 },
    condition: {
      type: String,
      enum: ["new", "used"],
      required: true,
    },
    stock: { type: Number, default: 1, min: 0 },
    description: { type: String, default: "" },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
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

// Text index to power the search bar (name/brand)
partSchema.index({ name: "text", brand: "text" });

const Part = mongoose.model("Part", partSchema);
export default Part;
