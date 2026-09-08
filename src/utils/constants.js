export const Restaurant_Name = "Mima";
export const Restaurant_Email = "info@mimafood.nl";
export const Restaurant_Phone = "+31 20 237 3630";
export const Restaurant_KVK = "82154996";
export const Restaurant_Address = "Jan Pieter Heijestraat 180, 1054 MN Amsterdam";

export const Instagram_Url = "https://www.instagram.com/mima.freshmediterranean/?hl=nl";
export const Tiktok_Url = "https://www.tiktok.com/@mima.freshmediterranean";
export const Whatsapp_Url =
  "https://wa.me/31202373630?text=Hello%2C%20I%20would%20like%20to%20make%20a%20reservation%20at%20Mima.%20Could%20you%20please%20let%20me%20know%20the%20availability%3F%20Thank%20you.";

export const navSections = ["home", "about", "menu", "gallery", "contact"];

export const Mima_Locations = [
  {
    id: "west",
    name: "Mima West",
    address: "Jan Pieter Heijestraat 180",
    postalCode: "1054 MN Amsterdam",
    phone: "+31 20 237 3630",
    mapsUrl: "https://maps.google.com/?q=Mima+West+Jan+Pieter+Heijestraat+180+Amsterdam",
  },
  {
    id: "depijp",
    name: "Mima De Pijp",
    address: "Ceintuurbaan 326",
    postalCode: "1075 GM Amsterdam",
    phone: "+31 20 223 6980",
    mapsUrl: "https://maps.google.com/?q=Mima+De+Pijp+Ceintuurbaan+326+Amsterdam",
  },
  {
    id: "zuidas",
    name: "Mima Zuidas",
    address: "Arnold Schönberglaan 7",
    postalCode: "1082 MJ Amsterdam",
    phone: "+31 20 261 4879",
    mapsUrl: "https://maps.google.com/?q=Mima+Zuidas+Arnold+Schonberglaan+7+Amsterdam",
  },
];

// todo - replace with actual url
export const backendUrl = "https://email.api.stepupanalytics.com/api/v1";

export const Mima_Storefront_X_Publishable_Api_Key =
  import.meta.env?.VITE_MEDUSA_PUBLISHABLE_KEY ||
  "pk_ee8d6f13e5e169cb533ca965388561cf566d728675487e1f0a40a75f7865159a";

// export const Mima_Backend_Url = import.meta.env?.VITE_MEDUSA_BACKEND_URL || "http://localhost:9000/";
export const Mima_Backend_Url = "https://belqees-backend.onrender.com/";

export const Belqees_Storefront_X_Publishable_Api_Key =
  Mima_Storefront_X_Publishable_Api_Key;
export const Belqees_Backend_Url = Mima_Backend_Url;
