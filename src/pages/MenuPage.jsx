import { useEffect } from "react";
import Menu from "../components/Menu/Menu";
import { Restaurant_Short_Name } from "../utils/constants";

// The title from index.html, captured before any page changes it.
const DEFAULT_TITLE = document.title;

export default function MenuPage() {
  useEffect(() => {
    document.title = `Menu | ${Restaurant_Short_Name}, Western Avenue`;
    if (!window.location.hash) window.scrollTo(0, 0);
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  return (
    <main>
      <Menu />
    </main>
  );
}
