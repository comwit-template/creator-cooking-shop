"use client";
import { Suspense, type ReactNode } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { HomeContent } from "./content";
import { HomeSkeleton } from "./skeleton";
export { NewArrivals } from "./new-arrivals";
export { NewArrivalsSkeleton } from "./skeleton";
export default function Home({ newArrivals }: { newArrivals: ReactNode }) {
  return (
    <AppScreen>
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent newArrivals={newArrivals} />
      </Suspense>
    </AppScreen>
  );
}
