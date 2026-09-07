import { lazy, Suspense, useCallback, useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";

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

  const goToSection = useCallback((id, behavior = "smooth") => {
    const element = document.getElementById(id);
    if (!element) return false;

    const navbarHeight = window.innerWidth <= 768 ? 110 : 0.15 * window.innerHeight;

    window.scrollTo({
      top: element.offsetTop - navbarHeight,
      behavior,
    });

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
