"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Footer from "@/components/Footer";

const STEPS = ["Information", "Shipping", "Payment"];

const SHIPPING_OPTIONS = [
  {
    id: "standard",
    label: "Standard Delivery",
    sub: "5–7 business days",
    price: 0,
    display: "Free",
  },
  {
    id: "express",
    label: "Express Delivery",
    sub: "2–3 business days",
    price: 500,
    display: "Rs. 500",
  },
  {
    id: "overnight",
    label: "Overnight Delivery",
    sub: "Next business day",
    price: 1000,
    display: "Rs. 1,000",
  },
];

const formatPrice = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;

function Field({ label, id, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs tracking-widest uppercase text-zinc-500"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function ProgressBar({ step }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((label, i) => {
        const idx = i + 1;
        const isActive = step === idx;
        const isDone = step > idx;

        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 ${
                  isDone
                    ? "bg-[#2b2320] border-[#2b2320] text-white"
                    : isActive
                      ? "bg-amber-500 border-amber-500 text-white"
                      : "bg-white border-zinc-200 text-zinc-400"
                }`}
              >
                {isDone ? "✓" : idx}
              </div>
              <span
                className={`text-xs tracking-wider uppercase hidden sm:block ${
                  isActive
                    ? "text-amber-600 font-medium"
                    : isDone
                      ? "text-[#2b2320]"
                      : "text-zinc-400"
                }`}
              >
                {label}
              </span>
            </div>

            {i < STEPS.length - 1 && (
              <div
                className={`h-0.5 w-16 sm:w-24 mx-1 ${
                  step > idx ? "bg-[#2b2320]" : "bg-zinc-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function OrderSummary({ shippingOption, items }) {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
    0,
  );
  const shipping = shippingOption?.price || 0;

  return (
    <div className="bg-zinc-50 rounded-xl p-6">
      <h3 className="font-brand-luxury text-sm tracking-widest uppercase text-[#2b2320] mb-5">
        Order Summary
      </h3>

      <div className="space-y-4 mb-5">
        {items.map((item, index) => (
          <div
            key={item.slug || item.id || index}
            className="flex gap-3 items-center"
          >
            <div className="relative w-14 flex-shrink-0 overflow-hidden rounded bg-zinc-100 aspect-[3/4]">
              <img
                src={item.image || item.primaryImage}
                alt={item.name || "ZAROON Product"}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs text-[#2b2320] font-medium leading-snug line-clamp-2">
                {item.name}
              </p>
              {item.size && (
                <p className="text-xs text-zinc-400 mt-0.5">
                  Size: {item.size}
                </p>
              )}
              <p className="text-xs text-zinc-400 mt-0.5">
                Qty: {item.qty || 1}
              </p>
            </div>

            <p className="text-xs font-medium text-[#2b2320] flex-shrink-0">
              {formatPrice(Number(item.price || 0) * Number(item.qty || 1))}
            </p>
          </div>
        ))}
      </div>

      <div className="border-t border-zinc-200 pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-zinc-500">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-zinc-500">
          <span>Shipping</span>
          <span>
            {shipping === 0 ? (
              <span className="text-emerald-600">Free</span>
            ) : (
              formatPrice(shipping)
            )}
          </span>
        </div>
        <div className="flex justify-between font-medium text-[#2b2320] pt-2 border-t border-zinc-200">
          <span>Total</span>
          <span className="font-serif-luxury text-base">
            {formatPrice(subtotal + shipping)}
          </span>
        </div>
      </div>
    </div>
  );
}

function OrderConfirmation({ orderNumber, email }) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 flex items-center justify-center px-4 pt-28 pb-20">
        <div className="text-center max-w-md mx-auto">
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6 text-3xl text-emerald-500">
            ✓
          </div>
          <h1 className="font-brand-luxury text-2xl sm:text-3xl text-[#2b2320] tracking-widest uppercase mb-3">
            Order Received
          </h1>
          <p className="text-zinc-500 text-sm mb-6">
            Thank you! Your order has been received and payment is pending
            verification.
          </p>

          <div className="bg-zinc-50 rounded-xl p-6 text-left space-y-3 mb-8">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Order Number</span>
              <span className="font-medium text-[#2b2320]">{orderNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Payment Status</span>
              <span className="font-medium text-amber-600">
                Pending Verification
              </span>
            </div>
            <div className="flex justify-between text-sm gap-3">
              <span className="text-zinc-500">Email</span>
              <span className="font-medium text-[#2b2320] break-all">
                {email}
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-block bg-[#2b2320] text-white text-xs tracking-widest uppercase px-10 py-4 rounded hover:bg-black transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const [info, setInfo] = useState({
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    country: "Pakistan",
    postalCode: "",
  });

  const [selectedShipping, setSelectedShipping] = useState(SHIPPING_OPTIONS[0]);

  const [payment, setPayment] = useState({
    method: "JazzCash",
    transactionId: "",
    screenshot: null,
  });

  useEffect(() => {
    try {
      const savedCart = JSON.parse(localStorage.getItem("zaroon-cart") || "[]");
      setCartItems(Array.isArray(savedCart) ? savedCart : []);
    } catch (error) {
      console.error("Cart loading error:", error);
      setCartItems([]);
    }
    setCartLoaded(true);
  }, []);

  const inputCls =
    "border border-zinc-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#2b2320] w-full transition-colors bg-white";

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (
      !info.email ||
      !info.phone ||
      !info.firstName ||
      !info.address ||
      !info.city
    ) {
      alert("Please complete your shipping information.");
      setStep(1);
      return;
    }

    if (!payment.transactionId.trim()) {
      alert("Please enter your payment transaction ID.");
      setStep(3);
      return;
    }

    if (!payment.screenshot) {
      alert("Please upload your payment screenshot.");
      setStep(3);
      return;
    }

    try {
      const subtotal = cartItems.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
        0,
      );
      const shippingCost = Number(selectedShipping.price || 0);

      const orderData = {
        customer: {
          firstName: info.firstName,
          lastName: info.lastName,
          email: info.email,
          phone: info.phone,
        },
        shippingAddress: {
          address: info.address,
          city: info.city,
          country: info.country,
          postalCode: info.postalCode,
        },
        items: cartItems.map((item) => ({
          productId: String(item._id || item.id || ""),
          slug: item.slug || "",
          name: item.name || item.title || "Product",
          image: item.image || item.primaryImage || "",
          size: item.size || "",
          price: Number(item.price || 0),
          qty: Number(item.qty || 1),
        })),
        shippingMethod: selectedShipping.label,
        shippingCost,
        subtotal,
        total: subtotal + shippingCost,
        payment: {
          method: payment.method,
          transactionId: payment.transactionId,
        },
        paymentStatus: "Pending Verification",
      };

      // Send order fields and screenshot as multipart form data
      const formData = new FormData();
      formData.append("orderData", JSON.stringify(orderData));
      formData.append("paymentScreenshot", payment.screenshot);

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Order could not be placed.");
      }

      setOrderNumber(
        result.orderNumber || result.order?.orderNumber || "Order Received",
      );
      localStorage.removeItem("zaroon-cart");
      setCartItems([]);
      setOrderPlaced(true);
    } catch (error) {
      console.error("Place Order Error:", error);
      alert(error.message || "Something went wrong!");
    }
  };

  if (!cartLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-zinc-500">Loading checkout...</p>
      </div>
    );
  }

  if (orderPlaced) {
    return <OrderConfirmation orderNumber={orderNumber} email={info.email} />;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="mb-6 flex items-center gap-2 text-xs tracking-widest uppercase text-zinc-400">
            <Link href="/" className="hover:text-[#2b2320]">
              Home
            </Link>
            <span>/</span>
            <Link href="/cart" className="hover:text-[#2b2320]">
              Cart
            </Link>
            <span>/</span>
            <span className="text-[#2b2320]">Checkout</span>
          </nav>

          <h1 className="font-brand-luxury text-3xl sm:text-4xl text-[#2b2320] tracking-widest uppercase mb-8 text-center">
            Checkout
          </h1>

          <ProgressBar step={step} />

          {cartItems.length === 0 ? (
            <div className="text-center py-12">
              <h2 className="text-lg text-[#2b2320] mb-3">
                Your cart is empty
              </h2>
              <p className="text-sm text-zinc-500 mb-6">
                Add some products before proceeding to checkout.
              </p>
              <Link
                href="/"
                className="inline-block bg-[#2b2320] text-white text-xs tracking-widest uppercase px-8 py-4 rounded hover:bg-black"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              <div className="lg:hidden mb-6">
                <button
                  onClick={() => setSummaryOpen((o) => !o)}
                  className="w-full flex items-center justify-between text-xs tracking-widest uppercase text-[#2b2320] border border-zinc-200 rounded-lg px-4 py-3"
                >
                  <span>Order Summary</span>
                  <span>{summaryOpen ? "▲" : "▼"}</span>
                </button>
                {summaryOpen && (
                  <div className="mt-2">
                    <OrderSummary
                      shippingOption={selectedShipping}
                      items={cartItems}
                    />
                  </div>
                )}
              </div>

              <div className="lg:grid lg:grid-cols-5 lg:gap-12">
                <div className="lg:col-span-3">
                  {/* STEP 1: INFORMATION */}
                  {step === 1 && (
                    <div className="space-y-8">
                      <div>
                        <h2 className="font-brand-luxury text-sm tracking-widest uppercase text-[#2b2320] mb-4">
                          Contact
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="Email" id="email">
                            <input
                              id="email"
                              type="email"
                              placeholder="you@example.com"
                              value={info.email}
                              onChange={(e) =>
                                setInfo({ ...info, email: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Phone" id="phone">
                            <input
                              id="phone"
                              type="tel"
                              placeholder="+92 300 0000000"
                              value={info.phone}
                              onChange={(e) =>
                                setInfo({ ...info, phone: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                        </div>
                      </div>

                      <div>
                        <h2 className="font-brand-luxury text-sm tracking-widest uppercase text-[#2b2320] mb-4">
                          Shipping Address
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Field label="First Name" id="firstName">
                            <input
                              id="firstName"
                              type="text"
                              placeholder="First Name"
                              value={info.firstName}
                              onChange={(e) =>
                                setInfo({ ...info, firstName: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Last Name" id="lastName">
                            <input
                              id="lastName"
                              type="text"
                              placeholder="Last Name"
                              value={info.lastName}
                              onChange={(e) =>
                                setInfo({ ...info, lastName: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <div className="sm:col-span-2">
                            <Field label="Address" id="address">
                              <input
                                id="address"
                                type="text"
                                placeholder="Your complete address"
                                value={info.address}
                                onChange={(e) =>
                                  setInfo({ ...info, address: e.target.value })
                                }
                                className={inputCls}
                              />
                            </Field>
                          </div>
                          <Field label="City" id="city">
                            <input
                              id="city"
                              type="text"
                              placeholder="Lahore"
                              value={info.city}
                              onChange={(e) =>
                                setInfo({ ...info, city: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Country" id="country">
                            <select
                              id="country"
                              value={info.country}
                              onChange={(e) =>
                                setInfo({ ...info, country: e.target.value })
                              }
                              className={inputCls}
                            >
                              <option>Pakistan</option>
                              <option>UAE</option>
                              <option>UK</option>
                              <option>USA</option>
                            </select>
                          </Field>
                          <Field label="Postal Code" id="postalCode">
                            <input
                              id="postalCode"
                              type="text"
                              placeholder="54000"
                              value={info.postalCode}
                              onChange={(e) =>
                                setInfo({ ...info, postalCode: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                        </div>
                      </div>

                      <button
                        onClick={() => setStep(2)}
                        className="w-full bg-[#2b2320] text-white text-xs tracking-widest uppercase py-4 rounded-lg hover:bg-black transition-colors"
                      >
                        Continue to Shipping
                      </button>
                    </div>
                  )}

                  {/* STEP 2: SHIPPING */}
                  {step === 2 && (
                    <div className="space-y-6">
                      <h2 className="font-brand-luxury text-sm tracking-widest uppercase text-[#2b2320] mb-2">
                        Shipping Method
                      </h2>
                      <div className="space-y-3">
                        {SHIPPING_OPTIONS.map((opt) => (
                          <label
                            key={opt.id}
                            className={`flex items-center justify-between border rounded-lg px-4 py-4 cursor-pointer transition-colors ${
                              selectedShipping.id === opt.id
                                ? "border-[#2b2320] bg-[#2b2320]/5"
                                : "border-zinc-200 hover:border-zinc-300"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="shipping"
                                checked={selectedShipping.id === opt.id}
                                onChange={() => setSelectedShipping(opt)}
                                className="accent-[#2b2320]"
                              />
                              <div>
                                <p className="text-sm font-medium text-[#2b2320]">
                                  {opt.label}
                                </p>
                                <p className="text-xs text-zinc-400">
                                  {opt.sub}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`text-sm font-medium ${opt.price === 0 ? "text-emerald-600" : "text-[#2b2320]"}`}
                            >
                              {opt.display}
                            </span>
                          </label>
                        ))}
                      </div>
                      <div className="flex flex-col gap-3 pt-2">
                        <button
                          onClick={() => setStep(3)}
                          className="w-full bg-[#2b2320] text-white text-xs tracking-widest uppercase py-4 rounded-lg hover:bg-black"
                        >
                          Continue to Payment
                        </button>
                        <button
                          onClick={() => setStep(1)}
                          className="text-xs tracking-widest uppercase text-zinc-400 py-2"
                        >
                          ← Back
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 3: JAZZCASH / EASYPAISA ONLY */}
                  {step === 3 && (
                    <div className="space-y-6">
                      <h2 className="font-brand-luxury text-sm tracking-widest uppercase text-[#2b2320] mb-2">
                        Payment Details
                      </h2>
                      <p className="text-sm text-zinc-500">
                        Send your payment and upload the payment screenshot for
                        verification.
                      </p>

                      {/* JazzCash option */}
                      <div
                        className={`border rounded-xl p-5 ${payment.method === "JazzCash" ? "border-[#2b2320] bg-zinc-50" : "border-zinc-200"}`}
                      >
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={payment.method === "JazzCash"}
                            onChange={() =>
                              setPayment({ ...payment, method: "JazzCash" })
                            }
                            className="accent-[#2b2320]"
                          />
                          <span className="text-lg font-semibold text-orange-600">
                            JazzCash
                          </span>
                        </label>
                        {payment.method === "JazzCash" && (
                          <div className="mt-4 space-y-3">
                            <Field
                              label="JazzCash Account Number"
                              id="jazzcashNumber"
                            >
                              <input
                                id="jazzcashNumber"
                                value="0300 1234567"
                                readOnly
                                className={inputCls}
                              />
                            </Field>
                            <p className="text-xs text-zinc-500">
                              Send payment to this JazzCash number.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* EasyPaisa option */}
                      <div
                        className={`border rounded-xl p-5 ${payment.method === "EasyPaisa" ? "border-[#2b2320] bg-zinc-50" : "border-zinc-200"}`}
                      >
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={payment.method === "EasyPaisa"}
                            onChange={() =>
                              setPayment({ ...payment, method: "EasyPaisa" })
                            }
                            className="accent-[#2b2320]"
                          />
                          <span className="text-lg font-semibold text-green-600">
                            EasyPaisa
                          </span>
                        </label>
                        {payment.method === "EasyPaisa" && (
                          <div className="mt-4 space-y-3">
                            <Field
                              label="EasyPaisa Account Number"
                              id="easypaisaNumber"
                            >
                              <input
                                id="easypaisaNumber"
                                value="0300 7654321"
                                readOnly
                                className={inputCls}
                              />
                            </Field>
                            <p className="text-xs text-zinc-500">
                              Send payment to this EasyPaisa number.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Transaction ID */}
                      <Field label="Transaction ID *" id="transactionId">
                        <input
                          id="transactionId"
                          type="text"
                          placeholder="Enter your payment transaction ID"
                          value={payment.transactionId}
                          onChange={(e) =>
                            setPayment({
                              ...payment,
                              transactionId: e.target.value,
                            })
                          }
                          className={inputCls}
                        />
                      </Field>

                      {/* Screenshot */}
                      <Field
                        label="Payment Screenshot *"
                        id="paymentScreenshot"
                      >
                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 rounded-xl p-8 cursor-pointer hover:bg-zinc-50 transition-colors">
                          <span className="text-3xl mb-3">📷</span>
                          <span className="text-sm text-[#2b2320] text-center">
                            Click to upload payment screenshot
                          </span>
                          <span className="text-xs text-zinc-400 mt-2">
                            JPG or PNG — Maximum 5MB
                          </span>
                          <input
                            id="paymentScreenshot"
                            type="file"
                            accept="image/jpeg,image/png"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (
                                !["image/jpeg", "image/png"].includes(file.type)
                              ) {
                                alert("Please upload a JPG or PNG image.");
                                e.target.value = "";
                                return;
                              }
                              if (file.size > 5 * 1024 * 1024) {
                                alert("Screenshot must be smaller than 5MB.");
                                e.target.value = "";
                                return;
                              }
                              setPayment({ ...payment, screenshot: file });
                            }}
                          />
                        </label>
                        {payment.screenshot && (
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <p className="text-xs text-emerald-600 truncate">
                              ✓ {payment.screenshot.name}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setPayment({ ...payment, screenshot: null })
                              }
                              className="text-xs text-red-500 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </Field>

                      <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-4 text-sm text-zinc-500">
                        Payment status will remain pending until we verify your
                        screenshot.
                      </div>

                      <div className="flex flex-col gap-3">
                        <button
                          onClick={handlePlaceOrder}
                          className="w-full bg-[#2b2320] text-white text-xs tracking-widest uppercase py-4 rounded-lg hover:bg-black transition-colors"
                        >
                          Place Order
                        </button>
                        <button
                          onClick={() => setStep(2)}
                          className="text-xs tracking-widest uppercase text-zinc-400 hover:text-[#2b2320] py-2"
                        >
                          ← Back
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="hidden lg:block lg:col-span-2 mt-0">
                  <div className="sticky top-28">
                    <OrderSummary
                      shippingOption={selectedShipping}
                      items={cartItems}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
