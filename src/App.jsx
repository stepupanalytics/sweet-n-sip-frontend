import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";

import Navbar from "./components/Navabar/Navbar";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import FooterSkeleton from "./components/Footer/FooterSkeleton";
import PageLoader from "./components/Loader/PageLoader";
import { CartProvider } from "./context/CartContext";
import CartDrawer from "./components/Cart/CartDrawer";
import PickupNotice from "./components/Notices/PickupNotice";
import CookieBanner from "./components/CookieBanner/CookieBanner";
import { getCookieConsent, saveCookieConsent } from "./utils/cookieConsent";

const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const CheckoutPaymentPage = lazy(() => import("./pages/CheckoutPaymentPage"));
const TrackOrderPage = lazy(() => import("./pages/TrackOrderPage"));
const Footer = lazy(() => import("./components/Footer/Footer"));

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showCookieBanner, setShowCookieBanner] = useState(() => getCookieConsent() === null);

  const chooseCookies = choice => {
    setShowCookieBanner(false);
    saveCookieConsent(choice);
  };

  const goToSection = useCallback((id, behavior = "smooth") => {
    const element = document.getElementById(id);
    if (!element) return false;

    const navbarHeight = 96;

    window.scrollTo({
      top: element.getBoundingClientRect().top + window.scrollY - navbarHeight,
      behavior,
    });

    return true;
  }, []);

  const navigateToSection = useCallback(
    id => {
      // The menu has its own page; every "go to menu" link lands there
      if (id === "menu") {
        navigate("/menu");
        return;
      }
      navigate(`/#${id}`);

      if (location.pathname === "/") {
        goToSection(id);
      }
    },
    [goToSection, location.pathname, navigate]
  );

  useEffect(() => {
    if (location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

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
      {!isCheckout && <Navbar navigateToSection={navigateToSection} />}
      {/* The navbar is fixed; pages need room under it */}
      {!isCheckout && <div aria-hidden="true" className="h-24" />}
      {/* The checkout pages show it under their own header */}
      {!isCheckout && <PickupNotice />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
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
      </Routes>
      {!isCheckout && (
        <Suspense fallback={<FooterSkeleton />}>
          <Footer
            navigateToSection={navigateToSection}
            onOpenCookieSettings={() => setShowCookieBanner(true)}
          />
        </Suspense>
      )}
      <CartDrawer />
      {showCookieBanner && <CookieBanner onChoose={chooseCookies} />}
    </CartProvider>
  );
}

export default App;
