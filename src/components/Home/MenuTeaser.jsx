import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../translations/en";
import { getStoreMenu } from "../../services/menuService";
import { formatPrice } from "../../utils/currency";

// Photos from @thesweetnsip, each matched to the menu category it comes from. `section` keys the
// tile's title in the translations; `category` is the category handle from GET /store/menu.
const SHOTS = [
  { section: "cookie-dough-club", category: "the-cookie-dough-club", img: "/sns/cookie.webp", alt: "Warm cookie dough with chocolate drizzle and cream" },
  { section: "brownie-bar", category: "the-brownie-bar", img: "/sns/brownie-pour.webp", alt: "Warm sauce poured over a brownie" },
  { section: "milkshakes", category: "milkshakes", img: "/sns/biscoff-shake.webp", alt: "A thick Lotus milkshake with crumb on top" },
  { section: "sip-society", category: "the-sip-society", img: "/sns/lotus.webp", alt: "Hot chocolate with cream and a Lotus biscuit" },
];

/** Category handle to its cheapest SKU price. */
function cheapestByCategory(menu) {
  const prices = {};
  for (const category of menu.categories) {
    const all = category.items.flatMap(item => item.skus.map(sku => sku.price)).filter(Number.isFinite);
    if (all.length) prices[category.handle] = Math.min(...all);
  }
  return prices;
}

export default function MenuTeaser() {
  const { t } = useTranslation();
  // "From Â£x" lines appear once the menu has loaded; without it the tiles show no price
  const [fromPrices, setFromPrices] = useState({});

  useEffect(() => {
    let active = true;
    getStoreMenu()
      .then(menu => {
        if (active) setFromPrices(cheapestByCategory(menu));
      })
      .catch(err => console.warn("Menu prices for the home page did not load:", err));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="menu" aria-labelledby="menu-teaser-title" className="bg-milk py-14 md:flex md:h-svh md:items-center md:py-0 md:pt-24">
      <div className="wrap">
        <div className="md:flex md:items-end md:justify-between md:gap-12">
          <div>
            <h2 id="menu-teaser-title" className="sign-type m-0 text-[clamp(3rem,13vw,6.5rem)] text-night">
              {t("home.teaser.title")}
            </h2>
            <p className="m-0 mt-4 max-w-[44ch] text-[17px] leading-normal text-night md:text-lg">
              {t("home.teaser.body")}
            </p>
          </div>
          <Link to="/menu" className="btn mt-6 hidden shrink-0 md:inline-flex">
            {t("home.teaser.cta")}
          </Link>
        </div>

        <ul className="m-0 mt-9 grid list-none grid-cols-2 gap-x-3 gap-y-6 p-0 md:mt-12 md:grid-cols-4 md:gap-x-5">
          {SHOTS.map(shot => (
            <li key={shot.section}>
              <Link to={`/menu#${shot.category}`} className="group block">
                <div className="aspect-square overflow-hidden bg-rose">
                  <img
                    src={shot.img}
                    alt={shot.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="m-0 mt-3 text-[17px] font-extrabold leading-tight text-night group-hover:text-cabin">
                  {t(`home.teaser.tiles.${shot.section}`)}
                </h3>
                {fromPrices[shot.category] !== undefined && (
                  <p className="m-0 mt-0.5 text-[15px] font-semibold tabular-nums text-cabin">
                    {t("home.teaser.from", { price: formatPrice(fromPrices[shot.category]) })}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>

        <Link to="/menu" className="btn mt-9 w-full md:hidden">
          {t("home.teaser.cta")}
        </Link>
      </div>
    </section>
  );
}
