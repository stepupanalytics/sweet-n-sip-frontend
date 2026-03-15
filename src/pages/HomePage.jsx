import { lazy, Suspense } from "react";
import Hero from "../components/Hero/Hero";
import Strip from "../components/Strip/Strip";
import Strip2 from "../components/Strip/Strip2";

import AboutSkeleton from "../components/About/AboutSkeleton";
import MenuSkeleton from "../components/Menu/MenuSkeleton";
import GallerySkeleton from "../components/Gallery/GallerySkeleton";
import ReservationSkeleton from "../components/Reservation/ReservationSkeleton";
import ContactSkeleton from "../components/Contact/ContactSkeleton";
import ReviewsSkeleton from "../components/Reviews/ReviewsSkeleton";

const About = lazy(() => import("../components/About/About"));
const Menu = lazy(() => import("../components/Menu/Menu"));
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
      <Suspense fallback={<MenuSkeleton />}>
        <Menu />
      </Suspense>
      <Strip2 />
      <Suspense fallback={<GallerySkeleton />}>
        <Gallery />
      </Suspense>
      <Strip />
      <Suspense fallback={<ReservationSkeleton />}>
        <Reservation />
      </Suspense>
      <Strip />
      <Suspense fallback={<ContactSkeleton />}>
        <Contact />
      </Suspense>
      <Strip />
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews />
      </Suspense>
    </>
  );
}
