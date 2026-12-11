import { getItemImage, getItemInitials } from "../../utils/menuImages";

/**
 * A menu item's photo, or until there is one, the board's placeholder tile:
 * rose card stock with the item's initials in the poster type.
 * Set `image` on the item (or `thumbnail` in Medusa) and the photo replaces it.
 */
export default function MenuItemImage({ item, className = "" }) {
  const image = getItemImage(item);

  return (
    <span className={`relative block overflow-hidden rounded-xl bg-rose ${className}`}>
      {image ? (
        <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="sign-type absolute inset-[5px] grid place-items-center rounded-[9px] border-[1.5px] border-dashed border-cabin/35 text-[1.9rem] text-cabin"
        >
          {getItemInitials(item?.menu_name || item?.name)}
        </span>
      )}
    </span>
  );
}
