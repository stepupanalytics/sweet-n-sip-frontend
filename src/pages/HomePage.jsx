import Hero from "../components/Home/Hero";
import MenuTeaser from "../components/Home/MenuTeaser";
import InstagramFeed from "../components/Home/InstagramFeed";
import Visit from "../components/Home/Visit";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <MenuTeaser />
      <Visit />
      <InstagramFeed />
    </main>
  );
}
