import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { connectDB } from "@/lib/mongoose";
import Product from "@/models/Product";
import { getDiscount, formatPrice } from "@/data/products";
import ProductActions from "@/components/ProductActions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;

  await connectDB();

  const product = await Product.findOne({ slug, active: true }).lean();

  if (!product) {
    return { title: "Product Not Found | ZAROON" };
  }

  const mainImage = product.image?.startsWith("/")
    ? product.image
    : `/${product.image}`;

  return {
    title: `${product.name} | ZAROON`,
    description: product.description,
    openGraph: {
      title: `${product.name} | ZAROON`,
      description: product.description,
      url: `/products/${product.slug}`,
      siteName: "ZAROON",
      type: "article",
      images: [
        {
          url: mainImage,
          width: 800,
          height: 1000,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | ZAROON`,
      description: product.description,
      images: [mainImage],
    },
  };
}

const img = (src) => (src?.startsWith("/") ? src : `/${src}`);

export default async function ProductPage({ params }) {
  const { slug } = await params;

  await connectDB();

  const product = await Product.findOne({
    slug,
    active: true,
  }).lean();

  if (!product) notFound();
  const serializableProduct = {
    ...product,
    _id: product._id.toString(),
  };

  const related = await Product.find({
    active: true,
    gender: product.gender,
    slug: { $ne: product.slug },
  })
    .limit(4)
    .lean();

  const discount = getDiscount(product.price, product.mrp);
  const mainImage = img(product.image);
  const hoverImage = product.hoverImage ? img(product.hoverImage) : null;

  return (
    <div className="min-h-screen w-full bg-white text-zinc-900">
      <main className="mx-auto max-w-[1400px] px-4 pt-28 pb-16 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-16">
          {/* Gallery */}
          <div className="w-full min-w-0 lg:w-[55%]">
            <div className="flex flex-col gap-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-zinc-100">
                <Image
                  src={mainImage}
                  alt={`${product.name} - front`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover object-top"
                />
                {discount > 0 && (
                  <span className="absolute left-3 top-3 z-10 rounded-sm bg-black/85 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                    {discount}% OFF
                  </span>
                )}
              </div>

              {hoverImage && (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-zinc-100">
                  <Image
                    src={hoverImage}
                    alt={`${product.name} - alternate view`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover object-top"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="w-full min-w-0 lg:w-[45%] lg:pt-4">
            <nav className="mb-6 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-zinc-400">
              <Link href="/" className="hover:text-zinc-700">
                Home
              </Link>
              <span>/</span>
              <Link href={product.collection} className="hover:text-zinc-700">
                {product.category}
              </Link>
            </nav>

            <h1 className="font-serif text-2xl font-bold leading-snug sm:text-3xl lg:text-4xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold">
                {formatPrice(product.price)}
              </span>
              <span className="text-base text-zinc-400 line-through">
                {formatPrice(product.mrp)}
              </span>
            </div>

            <div className="mt-7 border-t border-zinc-100 pt-6">
              <p className="text-sm leading-relaxed text-zinc-600">
                {product.description}
              </p>
            </div>

            <ProductActions product={serializableProduct} />

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-zinc-100 pt-6 text-center text-[11px] text-zinc-500">
              <span>Free delivery over Rs.5000</span>
              <span>7-day returns</span>
              <span>Secure checkout</span>
            </div>
          </div>
        </div>
      </main>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
          <h2 className="mb-8 font-serif text-2xl tracking-wide">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/products/${item.slug}`}
                className="group"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-zinc-100">
                  <Image
                    src={img(item.image)}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-4 text-sm text-zinc-800">{item.name}</h3>
                <p className="mt-1 text-sm font-semibold">
                  {formatPrice(item.price)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
