import { LuFacebook, LuInstagram, LuTwitter } from "react-icons/lu";
import { Instagram_Url, Restaurant_Address, Restaurant_Phone } from "../../utils/constants";
import SocialIcon from "../SocialIcon/SocialIcon";
import { MdCall, MdLocationOn } from "react-icons/md";

export default function Banner({ navigateToSection }) {
  return (
    <div className="w-full  bg-(--color-highlight) flex px-2 sm:px-10 py-2 items-center justify-center md:justify-between flex-wrap gap-3">
      <div className="flex gap-2 sm:gap-6 text-(--color-background) text-sm flex-col sm:flex-row items-center">
        <a href={`tel:${Restaurant_Phone}`} target="_blank" rel="noopener noreferrer">
          <p className="flex items-center gap-2">
            <MdCall size={18} />
            Call Us: {Restaurant_Phone}
          </p>
        </a>
        <p
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigateToSection("contact")}
        >
          <MdLocationOn size={18} />
          {Restaurant_Address}
        </p>
      </div>
      <div className="flex gap-6">
        <a href={Instagram_Url} target="_blank" rel="noopener noreferrer">
          <SocialIcon icon={<LuInstagram size={20} />} />
        </a>
        <a href={Instagram_Url} target="_blank" rel="noopener noreferrer">
          <SocialIcon icon={<LuFacebook size={20} />} />
        </a>
        <a href={Instagram_Url} target="_blank" rel="noopener noreferrer">
          <SocialIcon icon={<LuTwitter size={20} />} />
        </a>
      </div>
    </div>
  );
}
