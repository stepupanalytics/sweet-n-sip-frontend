import About from "../components/About/About";
import Contact from "../components/Contact/Contact";
import Gallery from "../components/Gallery/Gallery";
import Hero from "../components/Hero/Hero";
import Menu from "../components/Menu/Menu";
import Reservation from "../components/Reservation/Reservation";
import Strip from "../components/Strip/Strip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Strip />
      <About />
      <Menu />
      <Gallery />
      <Reservation />
      <Contact />
    </>
  );
}
