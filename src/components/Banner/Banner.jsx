import { LuFacebook, LuInstagram, LuMapPin, LuPhoneCall, LuTwitter } from "react-icons/lu";
import { TbBrandTiktok } from "react-icons/tb";
import {
  Facebook_Url,
  Instagram_Url,
  Restaurant_Address,
  Restaurant_Phone,
  Tiktok_Url,
  Twitter_Url,
} from "../../utils/constants";

export default function Banner({ navigateToSection }) {
  const handleContactNavigate = event => {
    if (!navigateToSection) return;
    event.preventDefault();
    navigateToSection("contact");
  };

  return (
    <div className="relative overflow-hidden border-b border-(--color-background)/10 bg-(--color-highlight) text-(--color-background)">
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-2.5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:justify-start sm:gap-3 sm:text-sm">
          <a
            href={`tel:${Restaurant_Phone}`}
            className="inline-flex items-center gap-2 rounded-full border border-(--color-background)/20  px-3.5 py-1.5 font-medium tracking-wide text-(--color-background)/95 transition-colors duration-200 hover:bg-(--color-background)/12"
            aria-label={`Call ${Restaurant_Phone}`}
          >
            <span className="rounded-full bg-(--color-background)/15 p-1">
              <LuPhoneCall size={14} />
            </span>
            Call Us: {Restaurant_Phone}
          </a>

          <a
            href="/#contact"
            onClick={handleContactNavigate}
            className="inline-flex items-center gap-2 rounded-full border border-(--color-background)/20 px-3.5 py-1.5 font-medium tracking-wide text-(--color-background)/95 transition-colors duration-200 hover:bg-(--color-background)/12"
            aria-label="View restaurant location"
          >
            <span className="rounded-full bg-(--color-background)/15 p-1">
              <LuMapPin size={14} />
            </span>
            <span className="max-w-[42ch] truncate">{Restaurant_Address}</span>
          </a>
        </div>

        <div className="flex items-center justify-center gap-2">
          <a
            href={Instagram_Url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-(--color-background)/35 bg-(--color-background)/10 transition duration-200 hover:-translate-y-0.5 hover:bg-(--color-background) hover:text-(--color-highlight)"
          >
            <LuInstagram size={16} />
          </a>
          <a
            href={Tiktok_Url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-(--color-background)/35 bg-(--color-background)/10 transition duration-200 hover:-translate-y-0.5 hover:bg-(--color-background) hover:text-(--color-highlight)"
          >
            <TbBrandTiktok size={16} />
          </a>
          <a
            href={Facebook_Url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-(--color-background)/35 bg-(--color-background)/10 transition duration-200 hover:-translate-y-0.5 hover:bg-(--color-background) hover:text-(--color-highlight)"
          >
            <LuFacebook size={16} />
          </a>
          <a
            href={Twitter_Url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-(--color-background)/35 bg-(--color-background)/10 transition duration-200 hover:-translate-y-0.5 hover:bg-(--color-background) hover:text-(--color-highlight)"
          >
            <LuTwitter size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
