import { lazy, Suspense } from "react";
import Hero from "../components/Hero/Hero";
import Menu from "../components/Menu/Menu";
import Strip from "../components/Strip/Strip";
import Strip2 from "../components/Strip/Strip2";

import OrderProcessSkeleton from "../components/OrderProcess/OrderProcessSkeleton";
import AboutSkeleton from "../components/About/AboutSkeleton";
import GallerySkeleton from "../components/Gallery/GallerySkeleton";
import ReservationSkeleton from "../components/Reservation/ReservationSkeleton";
import ContactSkeleton from "../components/Contact/ContactSkeleton";
import ReviewsSkeleton from "../components/Reviews/ReviewsSkeleton";

const OrderProcess = lazy(() => import("../components/OrderProcess/OrderProcess"));
const About = lazy(() => import("../components/About/About"));
const Gallery = lazy(() => import("../components/Gallery/Gallery"));
const Reservation = lazy(() => import("../components/Reservation/Reservation"));
const Contact = lazy(() => import("../components/Contact/Contact"));
const Reviews = lazy(() => import("../components/Reviews/Reviews"));

export default function HomePage({ navigateToSection }) {
  return (
    <>
      <Hero navigateToSection={navigateToSection} />
      <Suspense fallback={<AboutSkeleton />}>
        <About />
      </Suspense>
      <Strip2 />
      <Suspense fallback={<OrderProcessSkeleton />}>
        <OrderProcess navigateToSection={navigateToSection} />
      </Suspense>
      <Menu />
      <Strip2 />
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews />
      </Suspense>
      <Suspense fallback={<GallerySkeleton />}>
        <Gallery />
      </Suspense>
      <Strip />
      {/* <Suspense fallback={<ReservationSkeleton />}>
        <Reservation />
      </Suspense>
      <Strip /> */}
      <Suspense fallback={<ContactSkeleton />}>
        <Contact />
      </Suspense>
      <Strip />
    </>
  );
}
