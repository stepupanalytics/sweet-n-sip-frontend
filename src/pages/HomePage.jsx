import About from "../components/About/About";
import Contact from "../components/Contact/Contact";
import Gallery from "../components/Gallery/Gallery";
import Hero from "../components/Hero/Hero";
import Menu from "../components/Menu/Menu";
import Reservation from "../components/Reservation/Reservation";
import Strip from "../components/Strip/Strip";
import Strip2 from "../components/Strip/Strip2";

export default function HomePage({ navigateToSection }) {
  return (
    <>
      <Hero navigateToSection={navigateToSection} />
      <About />
      <Strip2 />
      <Menu />
      <Strip />
      <Gallery />
      <Strip />
      <Reservation />
      <Strip />
      <Contact />
    </>
  );
}
