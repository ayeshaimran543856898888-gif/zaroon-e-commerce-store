import fs from "fs";
import path from "path";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import CategoriesGrid from "../components/categoriesGrid";
import { navigationData } from "../data/navigationData";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";
import Footer from "@/components/Footer";

// Server Component: Reads /public/hero/ folder dynamically (UNCHANGED)
function getHeroImages() {
  try {
    const heroDirectory = path.join(process.cwd(), "public", "hero");
    if (!fs.existsSync(heroDirectory)) {
      return [];
    }

    const files = fs.readdirSync(heroDirectory);
    const imageRegex = /\.(jpe?g|png|webp)$/i;

    const sortedImages = files
      .filter((file) => imageRegex.test(file))
      .sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      )
      .map((file) => `/hero/${file}`);

    return sortedImages;
  } catch (error) {
    console.error("Error reading hero images:", error);
    return [];
  }
}

// Server Component: reads any /public/<folder>/ dynamically (NEW)
function getImages(folder) {
  try {
    const dir = path.join(process.cwd(), "public", folder);
    if (!fs.existsSync(dir)) return [];

    return fs
      .readdirSync(dir)
      .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
      .sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      )
      .map((file) => `/${folder}/${file}`);
  } catch (error) {
    console.error(`Error reading ${folder} images:`, error);
    return [];
  }
}

export default function HomePage() {
  const heroImages = getHeroImages();
 

  // Combine products for the curtain-reveal placeholder product section
  const allFeaturedProducts = [
    ...navigationData.mens.products,
    ...navigationData.womens.products,
    ...navigationData.juniors.products,
  ];

  return (
    <div className="relative min-h-screen w-full bg-black text-white selection:bg-amber-500 selection:text-black">
      {/* FIXED NAVBAR (z-index: 50, transparent on hero, white on scroll past hero) */}

      {/* FIXED HERO (position: fixed, top: 0, height: 100vh, z-index: 0) */}
      <Hero images={heroImages} />
      

      {/* RESPONSIVE SPACER DIV (matches hero height for smooth curtain reveal) */}
      <div className="hidden lg:block lg:h-screen w-full pointer-events-none" aria-hidden="true" />

<main
  id="products-section"
  className="relative z-10 w-full bg-white text-zinc-900 min-h-screen"
>
  {/* SIX CATEGORY IMAGES */}
  <CategoriesGrid />
   </main>
    </div>
    );
}