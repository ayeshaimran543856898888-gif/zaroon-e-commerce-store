"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Search, User, ShoppingBag, Menu, ChevronDown } from "lucide-react";
import { navigationData } from "../data/navigationData";
import MegaMenu from "./MegaMenu";
import SearchModal from "./SearchModal";
import CartDrawer from "./CartDrawer";
import AccountModal from "./AccountModal";
import MobileDrawer from "./MobileDrawer";
import { usePathname } from "next/navigation";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Navbar({ isScrolledFromParent }) {
  const containerRef = useRef(null);
  const navBarRef = useRef(null);
  const navLinksRef = useRef(null);
  const logoRef = useRef(null);
  const iconsRef = useRef(null);

  const [activeMenu, setActiveMenu] = useState(null);
  const [isScrolledLocal, setIsScrolledLocal] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [cartItems, setCartItems] = useState([]);

  const pathname = usePathname();
  const isHome = pathname === "/";

  const hoverTimeoutRef = useRef(null);

  const handleNavMouseEnter = (menuKey) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setActiveMenu(menuKey);
  };

  const handleNavMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 180);
  };

  const handleMegaMenuMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
  };

  const handleMegaMenuMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 180);
  };

  const handleAddToCart = (product) => {
    setCartItems((prev) => [...prev, product]);
    setIsCartOpen(true);
  };

  const handleRemoveFromCart = (index) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  useGSAP(
    () => {
      const tl = gsap.timeline();
      tl.fromTo(
        navBarRef.current,
        { y: -50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
      );

      if (navLinksRef.current) {
        tl.fromTo(
          navLinksRef.current.children,
          { opacity: 0, y: -15 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out",
          },
          "-=0.4",
        );
      }

      ScrollTrigger.create({
        start: "top -80",
        end: 99999,
        onUpdate: (self) => {
          setIsScrolledLocal(self.progress > 0);
        },
      });
    },
    { scope: containerRef },
  );

  const isScrolled = isScrolledFromParent ?? isScrolledLocal;
  const isWhiteNav = !isHome || isScrolled || activeMenu !== null;

  const navItemClass = (key) =>
    `group flex items-center gap-1 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] font-sans transition-colors rounded-full ${
      activeMenu === key
        ? "bg-zinc-100 text-black shadow-inner"
        : isWhiteNav
          ? "text-zinc-800 hover:text-black hover:bg-zinc-100"
          : "text-white hover:text-white hover:bg-white/15 drop-shadow-xs"
    }`;

  useGSAP(
    () => {
      if (!navBarRef.current) return;
      if (isWhiteNav) {
        gsap.to(navBarRef.current, {
          backgroundColor: "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(16px)",
          boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.08)",
          borderBottomColor: "rgba(228, 228, 231, 0.9)",
          color: "#09090b",
          duration: 0.4,
          ease: "power2.out",
        });
      } else {
        gsap.to(navBarRef.current, {
          backgroundColor: "rgba(0, 0, 0, 0)",
          backdropFilter: "blur(0px)",
          boxShadow: "0 0 0 0 rgba(0,0,0,0)",
          borderBottomColor: "rgba(255, 255, 255, 0.12)",
          color: "#ffffff",
          duration: 0.4,
          ease: "power2.out",
        });
      }
    },
    { dependencies: [isWhiteNav], scope: containerRef },
  );

  return (
    <div ref={containerRef} className="relative w-full">
      <header
        ref={navBarRef}
        className="relative max-md:absolute max-md:top-0 max-md:left-0 z-50 w-full transition-colors border-b will-change-[background-color,border-color,box-shadow]"
        style={{
          backgroundColor: isWhiteNav
            ? "rgba(255, 255, 255, 0.98)"
            : "transparent",
          borderBottomColor: isWhiteNav
            ? "rgba(228, 228, 231, 0.9)"
            : "rgba(255, 255, 255, 0.12)",
          color: isWhiteNav ? "#09090b" : "#ffffff",
        }}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            {/* Mobile Hamburger */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setIsMobileOpen(true)}
                className={`p-2 rounded-md transition-colors ${
                  isWhiteNav
                    ? "text-zinc-900 hover:bg-zinc-100"
                    : "text-white hover:bg-white/10"
                }`}
                aria-label="Open mobile menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Logo */}
            <div ref={logoRef} className="flex min-w-0 items-center">
              <Link
                href="/"
                className="group flex items-center gap-2 sm:gap-3 transition-transform hover:scale-[1.02]"
              >
                <div
                  className={`relative flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rotate-45 border-2 transition-all duration-300 shadow-md ${
                    isWhiteNav
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-white bg-white/10 text-white backdrop-blur-xs group-hover:bg-white group-hover:text-black"
                  }`}
                >
                  <span className="-rotate-45 font-serif font-black text-sm tracking-tighter">
                    Z
                  </span>
                </div>

                <div className="flex min-w-0 flex-col">
                  <span
                    className={`font-brand-luxury text-lg tracking-[0.14em] sm:text-2xl sm:tracking-[0.22em] font-black uppercase transition-colors leading-none ${
                      isWhiteNav ? "text-zinc-950" : "text-white drop-shadow-sm"
                    }`}
                  >
                    ZAROON
                  </span>
                  <span
                    className={`text-[6px] tracking-[0.16em] sm:text-[7.5px] font-bold sm:tracking-[0.32em] uppercase mt-0.5 transition-colors ${
                      isWhiteNav
                        ? "text-amber-800"
                        : "text-amber-300 drop-shadow-xs"
                    }`}
                  >
                    PREMIUM CLOTHING BRAND
                  </span>
                </div>
              </Link>
            </div>

            {/* Center Navigation */}
            <nav
              ref={navLinksRef}
              className="hidden lg:flex items-center space-x-1"
            >
              {/* HOME */}
              <Link
                href="/"
                onClick={() => setActiveMenu(null)}
                onMouseEnter={() => handleNavMouseEnter(null)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] font-sans transition-colors rounded-full ${
                  isWhiteNav
                    ? "text-zinc-800 hover:text-black hover:bg-zinc-100"
                    : "text-white hover:text-white hover:bg-white/15 drop-shadow-xs"
                }`}
              >
                HOME
              </Link>

              {/* MEN'S */}
              <div
                className="relative"
                onMouseEnter={() => handleNavMouseEnter("mens")}
                onMouseLeave={handleNavMouseLeave}
              >
                <Link
                  href="/mens"
                  onClick={() => setActiveMenu(null)}
                  className={navItemClass("mens")}
                >
                  <span>MEN&apos;S</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeMenu === "mens" ? "rotate-180 text-amber-600" : ""
                    }`}
                  />
                </Link>
              </div>

              {/* WOMEN'S */}
              <div
                className="relative"
                onMouseEnter={() => handleNavMouseEnter("womens")}
                onMouseLeave={handleNavMouseLeave}
              >
                <Link
                  href="/womens"
                  onClick={() => setActiveMenu(null)}
                  className={navItemClass("womens")}
                >
                  <span>WOMEN&apos;S</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeMenu === "womens" ? "rotate-180 text-amber-600" : ""
                    }`}
                  />
                </Link>
              </div>

              {/* JUNIORS */}
              <div
                className="relative"
                onMouseEnter={() => handleNavMouseEnter("juniors")}
                onMouseLeave={handleNavMouseLeave}
              >
                <Link
                  href="/juniors"
                  onClick={() => setActiveMenu(null)}
                  className={navItemClass("juniors")}
                >
                  <span>JUNIORS</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeMenu === "juniors"
                        ? "rotate-180 text-amber-600"
                        : ""
                    }`}
                  />
                </Link>
              </div>
            </nav>

            {/* Right Icons */}
            <div
              ref={iconsRef}
              className="flex shrink-0 items-center space-x-0.5 sm:space-x-2"
            >
              <button
                onClick={() => setIsSearchOpen(true)}
                className={`p-1.5 sm:p-2.5 rounded-full transition-all duration-200 ${
                  isWhiteNav
                    ? "text-zinc-800 hover:bg-zinc-100 hover:text-black"
                    : "text-white hover:bg-white/15 drop-shadow-xs"
                }`}
                aria-label="Search collection"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                onClick={() => setIsAccountOpen(true)}
                className={`p-1.5 sm:p-2.5 rounded-full transition-all duration-200 ${
                  isWhiteNav
                    ? "text-zinc-800 hover:bg-zinc-100 hover:text-black"
                    : "text-white hover:bg-white/15 drop-shadow-xs"
                }`}
                aria-label="User Account"
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className={`relative p-1.5 sm:p-2.5 rounded-full transition-all duration-200 ${
                  isWhiteNav
                    ? "text-zinc-800 hover:bg-zinc-100 hover:text-black"
                    : "text-white hover:bg-white/15 drop-shadow-xs"
                }`}
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {cartItems.length > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[9px] font-bold text-white shadow-sm ring-2 ring-white">
                    {cartItems.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* MEGA MENU */}
        <MegaMenu
          data={activeMenu ? navigationData[activeMenu] : null}
          isOpen={activeMenu !== null}
          onMouseEnter={handleMegaMenuMouseEnter}
          onMouseLeave={handleMegaMenuMouseLeave}
          onAddToCart={handleAddToCart}
        />
      </header>

      {/* MODALS */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveFromCart}
      />
      <AccountModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
      />
      <MobileDrawer
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        navigationData={navigationData}
        cartCount={cartItems.length}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />
    </div>
  );
}
