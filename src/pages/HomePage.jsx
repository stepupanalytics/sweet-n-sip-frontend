import About from "../components/About/About";
import Contact from "../components/Contact/Contact";
import Gallery from "../components/Gallery/Gallery";
import Hero from "../components/Hero/Hero";
import Menu from "../components/Menu/Menu";
import Reservation from "../components/Reservation/Reservation";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Menu />
      <Gallery />
      <Reservation />
      <Contact />
    </>
  );
}
