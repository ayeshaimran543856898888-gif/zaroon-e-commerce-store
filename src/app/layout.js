import { Geist, Geist_Mono, Playfair_Display, Cinzel } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Navbar from "../components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://zaroon.pk"),
  title: {
    default: "ZAROON | Premium Clothing Brand",
    template: "%s | ZAROON",
  },
  description: "ZAROON — Premium clothing brand. Official online store offering luxury menswear, womenswear, and juniors apparel.",
  openGraph: {
    title: "ZAROON | Premium Clothing Brand",
    description: "ZAROON — Premium clothing brand. Official online store offering luxury menswear, womenswear, and juniors apparel.",
    url: "https://zaroon.pk",
    siteName: "ZAROON",
    locale: "en_PK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZAROON | Premium Clothing Brand",
    description: "ZAROON — Premium clothing brand. Official online store.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${cinzel.variable} h-full antialiased scroll-smooth overflow-x-hidden`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-black text-white selection:bg-amber-500 selection:text-black overflow-x-hidden"
      >
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
