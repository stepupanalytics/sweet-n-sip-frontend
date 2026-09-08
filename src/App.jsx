import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Lenis from "lenis";

import Banner from "./components/Banner/Banner";
import Navbar from "./components/Navabar/Navbar";
import HomePage from "./pages/HomePage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import FooterSkeleton from "./components/Footer/FooterSkeleton";
import PageLoader from "./components/Loader/PageLoader";
import { CartProvider } from "./context/CartContext";
import CartDrawer from "./components/Cart/CartDrawer";

const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const CheckoutPaymentPage = lazy(() => import("./pages/CheckoutPaymentPage"));
const TrackOrderPage = lazy(() => import("./pages/TrackOrderPage"));
const Footer = lazy(() => import("./components/Footer/Footer"));

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const lenisRef = useRef(null);

  useEffect(() => {
    // Initialize buttery-smooth Lenis scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const goToSection = useCallback((id, behavior = "smooth") => {
    const element = document.getElementById(id);
    if (!element) return false;

    const navbarHeight = window.innerWidth <= 768 ? 90 : 0.12 * window.innerHeight;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(element, {
        offset: -navbarHeight,
        duration: 1.2,
      });
    } else {
      window.scrollTo({
        top: element.offsetTop - navbarHeight,
        behavior,
      });
    }

    return true;
  }, []);

  const navigateToSection = useCallback(
    id => {
      navigate(`/#${id}`);

      if (location.pathname === "/") {
        goToSection(id);
      }
    },
    [goToSection, location.pathname, navigate]
  );

  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;

    const sectionId = location.hash.slice(1);
    let attempts = 0;
    const maxAttempts = 20;

    const intervalId = setInterval(() => {
      attempts += 1;
      const didScroll = goToSection(sectionId);
      if (didScroll || attempts >= maxAttempts) {
        clearInterval(intervalId);
      }
    }, 120);

    return () => clearInterval(intervalId);
  }, [goToSection, location.hash, location.pathname]);

  const isCheckout = location.pathname.startsWith("/checkout");

  return (
    <CartProvider>
      {!isCheckout && <Banner navigateToSection={navigateToSection} />}
      {!isCheckout && <Navbar navigateToSection={navigateToSection} />}
      <Routes>
        <Route path="/" element={<HomePage navigateToSection={navigateToSection} />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route
          path="/checkout"
          element={
            <Suspense fallback={<PageLoader />}>
              <CheckoutPage navigateToSection={navigateToSection} />
            </Suspense>
          }
        />
        <Route
          path="/checkout/pay"
          element={
            <Suspense fallback={<PageLoader />}>
              <CheckoutPaymentPage navigateToSection={navigateToSection} />
            </Suspense>
          }
        />
        <Route
          path="/track-order"
          element={
            <Suspense fallback={<PageLoader />}>
              <TrackOrderPage navigateToSection={navigateToSection} />
            </Suspense>
          }
        />
        <Route
          path="/track"
          element={
            <Suspense fallback={<PageLoader />}>
              <TrackOrderPage navigateToSection={navigateToSection} />
            </Suspense>
          }
        />
        <Route
          path="/track/:id"
          element={
            <Suspense fallback={<PageLoader />}>
              <TrackOrderPage navigateToSection={navigateToSection} />
            </Suspense>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <Suspense fallback={<PageLoader />}>
              <TrackOrderPage navigateToSection={navigateToSection} />
            </Suspense>
          }
        />
      </Routes>
      {!isCheckout && (
        <Suspense fallback={<FooterSkeleton />}>
          <Footer navigateToSection={navigateToSection} />
        </Suspense>
      )}
      <CartDrawer />
    </CartProvider>
  );
}

export default App;
