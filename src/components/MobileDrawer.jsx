"use client";

import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import Link from "next/link";
import Image from "next/image";
import {
  X,
  ChevronDown,
  Search,
  User,
  ShoppingBag,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function MobileDrawer({
  isOpen,
  onClose,
  navigationData,
  cartCount,
  onOpenSearch,
  onOpenAccount,
  onOpenCart,
}) {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const [expandedSection, setExpandedSection] = useState(null);

  useEffect(() => {
    if (!overlayRef.current || !panelRef.current) return;

    if (isOpen) {
      document.body.style.overflow = "hidden";
      gsap.to(overlayRef.current, {
        opacity: 1,
        pointerEvents: "auto",
        duration: 0.3,
        ease: "power2.out",
      });
      gsap.fromTo(
        panelRef.current,
        { x: "-100%" },
        { x: "0%", duration: 0.35, ease: "power3.out" },
      );
    } else {
      document.body.style.overflow = "";
      gsap.to(overlayRef.current, {
        opacity: 0,
        pointerEvents: "none",
        duration: 0.25,
        ease: "power2.in",
      });
      gsap.to(panelRef.current, {
        x: "-100%",
        duration: 0.3,
        ease: "power2.in",
      });
    }
  }, [isOpen]);

  const toggleSection = (sectionKey) => {
    setExpandedSection((prev) => (prev === sectionKey ? null : sectionKey));
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity lg:hidden"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-[85vw] max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto"
        style={{ transform: "translateX(-100%)" }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-100">
          <div className="flex items-center gap-2">
            <span className="font-brand-luxury text-xl font-bold tracking-widest text-zinc-950">
              ZAROON
            </span>
            <span className="text-[9px] uppercase tracking-widest text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Atelier
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-100 text-zinc-600 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Action Icons Bar */}
        <div className="grid grid-cols-3 gap-2 px-5 py-3 border-b border-zinc-100 bg-zinc-50/70">
          <button
            onClick={() => {
              onClose();
              onOpenSearch();
            }}
            className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-zinc-200/70 text-zinc-800 text-[11px] font-semibold gap-1 hover:border-black"
          >
            <Search className="w-4 h-4 text-zinc-600" />
            Search
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-zinc-200/70 text-zinc-800 text-[11px] font-semibold gap-1 hover:border-black"
          >
            <User className="w-4 h-4 text-zinc-600" />
            Account
          </button>
          <button
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-zinc-200/70 text-zinc-800 text-[11px] font-semibold gap-1 hover:border-black relative"
          >
            <ShoppingBag className="w-4 h-4 text-zinc-600" />
            <span>Bag</span>
            {cartCount > 0 && (
              <span className="absolute top-1 right-3 h-4 w-4 rounded-full bg-amber-600 text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Navigation Accordion Items */}
        <div className="flex-1 px-5 py-4 space-y-1">
          {/* Home Link */}
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center justify-between py-3.5 text-base font-semibold text-zinc-900 border-b border-zinc-100 hover:text-amber-800 transition-colors"
          >
            <span>Home</span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400">
              Overview
            </span>
          </Link>

          {/* Men's Accordion */}
          {["mens", "womens", "juniors"].map((key) => {
            const section = navigationData[key];
            const isExpanded = expandedSection === key;
            const displayName =
              key === "mens"
                ? "Men's"
                : key === "womens"
                  ? "Women's"
                  : "Junior";

            return (
              <div key={key} className="border-b border-zinc-100">
                <div className="w-full flex items-center justify-between py-3.5">
                  <Link
                    href={
                      key === "mens"
                        ? "/mens"
                        : key === "womens"
                          ? "/womens"
                          : "/juniors"
                    }
                    onClick={onClose}
                    className="flex items-center gap-2 text-base font-semibold text-zinc-900 hover:text-amber-800 transition-colors"
                  >
                    <span>{displayName}</span>
                    {key === "juniors" && (
                      <span className="text-[9px] bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded font-bold uppercase">
                        Stylish Shirts
                      </span>
                    )}
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleSection(key)}
                    aria-label={`Toggle ${displayName} submenu`}
                    className="p-2"
                  >
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-400 transition-transform duration-300 ${
                        isExpanded ? "rotate-180 text-black" : ""
                      }`}
                    />
                  </button>
                </div>

                {/* Submenu Accordion Panel */}
                {isExpanded && (
                  <div className="pb-4 pl-2 pr-1 space-y-4 animate-in fade-in duration-200">
                    <p className="text-xs text-zinc-500 italic">
                      {section.tagline}
                    </p>

                    {/* Category list */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      {section.categories
                        .flatMap((cat) => cat.items)
                        .map((item, idx) => (
                          <Link
                            key={idx}
                            href={item.href}
                            onClick={onClose}
                            className="text-xs font-medium text-zinc-700 hover:text-black py-1 flex items-center justify-between"
                          >
                            <span>{item.name}</span>
                            {item.badge && (
                              <span className="text-[8px] bg-zinc-100 text-zinc-600 px-1 rounded uppercase">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                    </div>

                    {/* Featured Product Preview */}
                    <div className="pt-3 border-t border-zinc-100">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                        Featured 3 Pieces:
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {section.products.slice(0, 3).map((prod) => (
                          <div
                            key={prod.id}
                            className="flex flex-col rounded bg-zinc-50 p-1 border border-zinc-200/60"
                          >
                            <div className="relative aspect-[3/4] w-full overflow-hidden rounded">
                              <Image
                                src={prod.primaryImage}
                                alt={prod.name}
                                fill
                                sizes="90px"
                                className="object-cover"
                              />
                            </div>
                            <span className="text-[9px] font-bold text-zinc-900 truncate mt-1">
                              {prod.name}
                            </span>
                            <span className="text-[9px] font-semibold text-zinc-700">
                              ${prod.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer info in drawer */}
        <div className="p-5 border-t border-zinc-100 bg-zinc-50">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-zinc-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>Zaroon Private Client Concierge</span>
          </div>
          <p className="text-[11px] text-zinc-500">
            24/7 Styling Consultation & Global Express Shipping
          </p>
        </div>
      </div>
    </div>
  );
}
