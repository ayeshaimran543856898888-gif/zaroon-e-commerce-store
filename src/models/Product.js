/**
 * src/models/Product.js
 * Mongoose model — mirrors the shape produced by src/data/products.js.
 * The seed script populates this collection once; admin API routes manage it.
 */
import mongoose, { Schema, models } from "mongoose";

const ProductSchema = new Schema(
  {
    // ── Identity ──────────────────────────────────────────────────────────────
    /** Unique URL-safe identifier — e.g. "men-export-mens-fleece-hoodies-1" */
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    // ── Categorisation ────────────────────────────────────────────────────────
    /** Raw gender key: "men" | "women" | "juniors" | "tshirts" | … */
    gender: { type: String, required: true, trim: true },

    /** Display label: "Men's" | "Women's" | "Juniors" | "T-Shirts" | … */
    category: { type: String, required: true, trim: true },

    /** URL collection path: "/mens" | "/womens" | "/Juniors" | … */
    collection: { type: String, required: true, trim: true },

    // ── Content ───────────────────────────────────────────────────────────────
    name:        { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    /** Available sizes for this product, e.g. ["S","M","L","XL","XXL"] */
    sizes: { type: [String], default: [] },

    // ── Pricing ───────────────────────────────────────────────────────────────
    /** Selling price (Rs.) */
    price: { type: Number, required: true, min: 0 },

    /** Maximum retail price — used to compute discount percentage */
    mrp: { type: Number, required: true, min: 0 },

    // ── Images ────────────────────────────────────────────────────────────────
    /** Primary product image path (relative to /public) */
    image: { type: String, required: true },

    /** Optional hover / alternate image path */
    hoverImage: { type: String, default: null },

    // ── Admin controls ────────────────────────────────────────────────────────
    /** Soft-delete / hide from storefront without destroying the record */
    active: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true, // adds createdAt / updatedAt
  }
);

ProductSchema.index({ active: 1, createdAt: -1 });
ProductSchema.index({ active: 1, gender: 1, createdAt: -1 });
ProductSchema.index({ active: 1, category: 1, createdAt: -1 });

// Avoid OverwriteModelError during Next.js hot-reloads
const Product = models.Product ?? mongoose.model("Product", ProductSchema);
export default Product;

