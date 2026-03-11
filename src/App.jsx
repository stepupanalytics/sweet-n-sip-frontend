import { useCallback, useEffect } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";

import HomePage from "./pages/HomePage";
import Navbar from "./components/Navabar/Navbar";
import Footer from "./components/Footer/Footer";
import Banner from "./components/Banner/Banner";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const goToSection = useCallback((id, behavior = "smooth") => {
    const element = document.getElementById(id);
    if (!element) return false;

    const navbarHeight = window.innerWidth <= 768 ? 90 : 0.15 * window.innerHeight;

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

  return (
    <>
      <Banner navigateToSection={navigateToSection} />
      <Navbar navigateToSection={navigateToSection} />
      <Routes>
        <Route path="/" element={<HomePage navigateToSection={navigateToSection} />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      </Routes>
      <Footer navigateToSection={navigateToSection} />
    </>
  );
}

export default App;
