import { useEffect } from "react";
import Menu from "../components/Menu/Menu";
import { Restaurant_Short_Name } from "../utils/constants";

// The title from index.html, captured before any page changes it.
const DEFAULT_TITLE = document.title;

export default function MenuPage() {
  useEffect(() => {
    document.title = `Menu | ${Restaurant_Short_Name}, Western Avenue`;
    if (!window.location.hash) window.scrollTo(0, 0);
    // The navbar and the sticky section chips together cover the top 128px
    const root = document.documentElement;
    root.style.scrollPaddingTop = "136px";
    return () => {
      document.title = DEFAULT_TITLE;
      root.style.scrollPaddingTop = "";
    };
  }, []);

  return (
    <main>
      <Menu />
    </main>
  );
}
