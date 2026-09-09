import { useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuInstagram,
  LuMail,
  LuMapPin,
  LuPhone,
  LuSparkles,
} from "react-icons/lu";
import { TbBrandTiktok, TbBrandWhatsapp } from "react-icons/tb";
import {
  Instagram_Url,
  Mima_Locations,
  navSections,
  Restaurant_Email,
  Restaurant_KVK,
  Restaurant_Name,
  Tiktok_Url,
  Whatsapp_Url,
} from "../../utils/constants";
import { useTranslation } from "react-i18next";

const socialGallery = [
  {
    image: "/mima-images/instagram/ig_reel_Dbs3qYks0ZX.jpg",
    caption: "@mima.freshmediterranean",
    postUrl: "https://www.instagram.com/reel/Dbs3qYks0ZX/",
  },
  {
    image: "/mima-images/instagram/ig_reel_DblMCrdMzcD.jpg",
    caption: "@mima.freshmediterranean",
    postUrl: "https://www.instagram.com/reel/DblMCrdMzcD/",
  },
  {
    image: "/mima-images/instagram/ig_post_DYKik4ajOr4.jpg",
    caption: "@mima.freshmediterranean",
    postUrl: "https://www.instagram.com/p/DYKik4ajOr4/",
  },
  {
    image: "/mima-images/instagram/ig_reel_DZYMHF5KDAw.jpg",
    caption: "@mima.freshmediterranean",
    postUrl: "https://www.instagram.com/reel/DZYMHF5KDAw/",
  },
  {
    image: "/mima-images/instagram/ig_post_DX4p7CyDJaJ.jpg",
    caption: "@mima.freshmediterranean",
    postUrl: "https://www.instagram.com/p/DX4p7CyDJaJ/",
  },
  {
    image: "/mima-images/instagram/ig_reel_DDNKOkYukTD.jpg",
    caption: "@mima.freshmediterranean",
    postUrl: "https://www.instagram.com/reel/DDNKOkYukTD/",
  },
];

export default function Footer({ navigateToSection }) {
  const { t } = useTranslation();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterName, setNewsletterName] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleNavigate = (event, id) => {
    if (!navigateToSection) return;
    event.preventDefault();
    navigateToSection(id);
  };

  const handleNewsletterSubmit = event => {
    event.preventDefault();
    if (!newsletterEmail) return;
    setSubscribed(true);
    setNewsletterEmail("");
    setNewsletterName("");
  };

  return (
    <footer id="footer" className="relative overflow-hidden bg-[#1b382b] text-[#f7f3ec]">
      {/* Instagram Visual Gallery Grid */}
      <div className="border-b border-white/10 bg-[#14281f]">
        <div className="grid grid-cols-3 md:grid-cols-6">
          {socialGallery.map((item, idx) => (
            <a
              key={`ig-shot-${idx}`}
              href={item.postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden bg-black/40"
            >
              <img
                src={item.image}
                alt={item.caption}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-2 text-center">
                <LuInstagram size={22} className="text-[#f2d5bb]" />
                <span className="text-[10px] text-white font-medium mt-1 truncate max-w-full">
                  {item.caption}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Fan Club Newsletter Box */}
      <div className="border-b border-white/10 px-6 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c96d53] flex items-center gap-1.5">
                <LuSparkles size={12} />
                Mima Fan Club
              </span>
              <h3 className="mt-2 font-editorial text-2xl sm:text-3xl lg:text-4xl font-light text-[#f7f3ec] leading-tight">
                "We are no stalkers, but if we add to the menu we want our fans to know first!"
              </h3>
            </div>

            <div className="lg:col-span-6">
              {subscribed ? (
                <div className="rounded-2xl bg-white/10 p-5 text-center backdrop-blur-md border border-white/20">
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold text-[#f2d5bb]">
                    <LuCheck size={18} />
                    Thank you! Your submission has been received.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={newsletterName}
                    onChange={e => setNewsletterName(e.target.value)}
                    placeholder="Your Name"
                    className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs text-[#f7f3ec] outline-none placeholder:text-white/40 focus:border-[#f2d5bb] focus:bg-white/15"
                  />
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={e => setNewsletterEmail(e.target.value)}
                    placeholder="Email Address"
                    required
                    className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs text-[#f7f3ec] outline-none placeholder:text-white/40 focus:border-[#f2d5bb] focus:bg-white/15"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full bg-[#f2d5bb] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#1b382b] transition hover:bg-white shrink-0"
                  >
                    Join Club
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 sm:py-18 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand & Inquiries (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <a
                href="/#home"
                onClick={event => handleNavigate(event, "home")}
                className="inline-flex items-center gap-3 group"
                aria-label="Go to home"
              >
                <img
                  src="/61bcb6e4f68b4dd3a2fd59ae_Mima_Primary_Logo_Dark_Green-p-500.png"
                  alt="Mima logo"
                  className="h-12 w-auto object-contain brightness-0 invert"
                />
              </a>

              <p className="mt-4 text-xs font-light text-white/70 max-w-sm leading-relaxed">
                The best of Eastern Mediterranean cuisine in Amsterdam. A culinary home for those
                unwilling to sacrifice flavor in the name of healthy eating.
              </p>

              <div className="mt-6 space-y-2 text-xs font-light text-white/80">
                <p className="flex items-center gap-2">
                  <LuMail size={14} className="text-[#c96d53]" />
                  <a
                    href={`mailto:${Restaurant_Email}`}
                    className="hover:text-[#f2d5bb] transition"
                  >
                    {Restaurant_Email}
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <LuPhone size={14} className="text-[#c96d53]" />
                  <a
                    href={`tel:${Mima_Locations[0].phone}`}
                    className="hover:text-[#f2d5bb] transition"
                  >
                    {Mima_Locations[0].phone}
                  </a>
                </p>
              </div>
            </div>

            {/* Social Icons */}
            <div className="mt-8 flex items-center gap-3">
              <a
                href={Instagram_Url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mima Instagram"
                className="h-10 w-10 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-white transition hover:bg-[#f2d5bb] hover:text-[#1b382b] hover:border-transparent"
              >
                <LuInstagram size={17} />
              </a>
              <a
                href={Tiktok_Url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mima TikTok"
                className="h-10 w-10 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-white transition hover:bg-[#f2d5bb] hover:text-[#1b382b] hover:border-transparent"
              >
                <TbBrandTiktok size={17} />
              </a>
              <a
                href={Whatsapp_Url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mima WhatsApp"
                className="h-10 w-10 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-white transition hover:bg-[#f2d5bb] hover:text-[#1b382b] hover:border-transparent"
              >
                <TbBrandWhatsapp size={17} />
              </a>
            </div>
          </div>

          {/* Locations (5 cols) */}
          <div className="lg:col-span-5">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c96d53]">
              Locations in Amsterdam
            </h4>

            <div className="mt-6 space-y-5">
              {Mima_Locations.map(loc => (
                <div
                  key={loc.id}
                  className="border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between">
                    <h5 className="font-editorial text-lg font-medium text-[#f2d5bb]">
                      {loc.name}
                    </h5>
                    <a
                      href={loc.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] uppercase tracking-wider text-white/50 hover:text-white transition flex items-center gap-1"
                    >
                      <span>Directions</span>
                      <LuArrowRight size={10} />
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-white/70 font-light">
                    {loc.address} · {loc.postalCode}
                  </p>
                  <p className="mt-0.5 text-xs text-white/60 font-light">
                    <a href={`tel:${loc.phone}`} className="hover:text-white transition">
                      {loc.phone}
                    </a>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links & Info (3 cols) */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c96d53]">
              {t("footer.navigation")}
            </h4>

            <div className="mt-6 flex flex-col gap-3 text-xs uppercase tracking-[0.16em] font-medium text-white/75">
              {navSections.map(section => (
                <a
                  key={section}
                  href={`/#${section}`}
                  onClick={event => handleNavigate(event, section)}
                  className="hover:text-[#f2d5bb] transition-colors w-fit"
                >
                  {t(`navbar.${section}`)}
                </a>
              ))}
              <a
                href="/privacy-policy"
                className="hover:text-[#f2d5bb] transition-colors w-fit mt-2 pt-2 border-t border-white/10"
              >
                {t("privacy-policy.title")}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 sm:mt-18 border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50 font-light">
          <p>KvK {Restaurant_KVK}. Copyright © My Mima. All rights reserved.</p>

          <p>
            <a
              href="https://stepupanalytics.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              Website Crafted with 💛 by Step Up Analytics
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
