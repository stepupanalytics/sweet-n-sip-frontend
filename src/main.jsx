import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./translations/i18n";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary.jsx";
import { applyCookieConsent } from "./utils/cookieConsent";

applyCookieConsent();

createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <BrowserRouter>
      <StrictMode>
        <App />
      </StrictMode>
    </BrowserRouter>
  </ErrorBoundary>
);
