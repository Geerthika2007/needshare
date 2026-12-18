import mongoose from "mongoose";

export const ITEM_CATEGORIES = [
  "Books",
  "Laptops",
  "Cameras",
  "Bicycles",
  "Tools",
  "Electronics",
  "Sports Equipment",
  "Home Appliances",
  "Farming Equipment",
  "Other",
];

const itemLocationSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
      maxlength: [80, "City name cannot exceed 80 characters"],
    },
    area: {
      type: String,
      trim: true,
      maxlength: [100, "Area name cannot exceed 100 characters"],
      default: "",
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Item title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ITEM_CATEGORIES,
        message: "Please select a valid item category",
      },
    },
    images: {
      type: [String],
      required: [true, "At least one item image is required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 5,
        message: "Items must have between 1 and 5 images",
      },
    },
    imagePublicIds: {
      type: [String],
      default: [],
      select: false,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Item owner is required"],
    },
    pricingType: {
      type: String,
      required: [true, "Pricing type is required"],
      enum: {
        values: ["FREE", "PAID"],
        message: "Pricing type must be FREE or PAID",
      },
      uppercase: true,
    },
    pricePerDay: {
      type: Number,
      default: 0,
      min: [0, "Price per day cannot be negative"],
    },
    location: {
      type: itemLocationSchema,
      required: [true, "Location is required"],
    },
    availability: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["active", "borrowed", "unavailable", "archived"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

itemSchema.index({ title: "text", description: "text", category: "text" });
itemSchema.index({ category: 1, pricingType: 1, availability: 1 });
itemSchema.index({ "location.city": 1 });
itemSchema.index({ owner: 1, createdAt: -1 });

const Item = mongoose.model("Item", itemSchema);

export default Item;
