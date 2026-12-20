import { useTranslation } from "../../translations/en";
import { Instagram_Handle, Instagram_Url } from "../../utils/constants";

const FEED = [
  { img: "/sns/cabin-night.webp", alt: "A customer with two shakes in front of the cabin at night" },
  { img: "/sns/mango-cups.webp", alt: "Mango and Lotus dessert cups being topped" },
  { img: "/sns/softserve.webp", alt: "Soft serve with strawberries, mango and pineapple" },
  { img: "/sns/shakes-neon.webp", alt: "Two milkshakes held up under the neon sign" },
];

export default function InstagramFeed() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="feed-title" className="bg-milk py-14 md:flex md:h-svh md:items-center md:py-0 md:pt-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="feed-title" className="sign-type m-0 text-[clamp(3rem,13vw,5.5rem)] text-night">
            {t("home.visit.feed_title")}
          </h2>
          <a href={Instagram_Url} target="_blank" rel="noreferrer" className="btn">
            {t("home.visit.feed_cta", { handle: Instagram_Handle })}
          </a>
        </div>
        <ul className="m-0 mt-8 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-4">
          {FEED.map(post => (
            <li key={post.img}>
              <a href={Instagram_Url} target="_blank" rel="noreferrer" className="block aspect-[4/5] overflow-hidden bg-rose">
                <img src={post.img} alt={post.alt} loading="lazy" className="h-full w-full object-cover" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
