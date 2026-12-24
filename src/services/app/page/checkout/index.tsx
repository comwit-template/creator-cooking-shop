"use client";
import { sampleShop } from "@/lib/shop-mode";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { CheckoutSection } from "./checkout-section";
import { SampleCheckout } from "./sample-checkout";
export default function Checkout() {
  if (!useHydrated()) return null;
  return sampleShop ? <SampleCheckout /> : <CheckoutSection />;
}
