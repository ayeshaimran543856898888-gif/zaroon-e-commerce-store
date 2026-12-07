/**
 * GET  /api/products  → Public product listing
 * POST /api/products  → Admin-only product creation
 */

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import { requireAdmin } from "@/lib/auth";
import Product from "@/models/Product";

export const runtime = "nodejs";

// GET — Public products
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const gender = searchParams.get("gender");
    const category = searchParams.get("category");
    const activeOnly = searchParams.get("active") !== "false";

    const limit = Math.min(
      Math.max(Number(searchParams.get("limit") || 200), 1),
      200
    );

    const page = Math.max(
      Number(searchParams.get("page") || 1),
      1
    );

    const filter = {};

    if (activeOnly) filter.active = true;
    if (gender) filter.gender = gender;
    if (category) filter.category = category;

    const products = await Product.find(filter)
      .select("_id slug gender category collection name sizes price mrp image hoverImage active createdAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total =
      page === 1 && products.length < limit
        ? products.length
        : await Product.countDocuments(filter);

    return NextResponse.json(
      {
        success: true,
        products,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      {
        headers: {
          "Cache-Control": activeOnly
            ? "public, max-age=30, stale-while-revalidate=300"
            : "no-store",
        },
      }
    );

  } catch (error) {
    console.error("[GET /api/products]", error);

    return NextResponse.json(
      { success: false, error: "Unable to fetch products." },
      { status: 500 }
    );
  }
}

// POST — Admin only
export async function POST(request) {
  try {
    const isAdmin = await requireAdmin(request);

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please login as admin." },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json();

    const required = [
      "slug",
      "gender",
      "category",
      "collection",
      "name",
      "price",
      "mrp",
      "image",
    ];

    const missing = required.filter(
      (field) =>
        body[field] === undefined ||
        body[field] === null ||
        body[field] === ""
    );

    if (missing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields.",
          missing,
        },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(Number(body.price)) ||
      !Number.isFinite(Number(body.mrp)) ||
      Number(body.price) < 0 ||
      Number(body.mrp) < 0
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid product price." },
        { status: 400 }
      );
    }

    const existing = await Product.findOne({ slug: body.slug });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "Product slug already exists." },
        { status: 409 }
      );
    }

    const product = await Product.create(body);

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully.",
        product,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("[POST /api/products]", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: "Duplicate product slug." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: "Unable to create product." },
      { status: 500 }
    );
  }
}