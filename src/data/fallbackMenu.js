// The Sweet'N'Sip print menu (Sweet_N_Sip_Menu_Print_150x180cm.pdf) in the same
// shape as GET /store/menu. useMenu uses it when the API is not configured or
// cannot be reached, so the menu always shows.
//
// Photos: every item has a single `image` field. Leave it null to show the
// designed placeholder, or set it to a path such as "/menu/the-original-dream.jpg"
// (a file in public/menu/) and it will show with no other code change.

const SECTIONS = [
  {
    handle: "cookie-dough-club",
    name: "The Cookie Dough Club",
    description: "Warm cookie dough, topped with creamy soft serve.",
    items: [
      ["The Original Dream", "OG", 8.45],
      ["Cookies & Cream Crush", "Oreo", 8.45],
      ["Lotus Love Affair", "Lotus", 8.45],
      ["Dubai Royal Crunch", "Dubai kunafa", 9.95],
      ["Kinder Bueno Bliss", "Kinder", 8.45],
      ["Nutella Heaven", "Nutella", 8.45],
    ],
  },
  {
    handle: "cake-o-clock",
    name: "Cake O'Clock",
    description: "Because there's always room for cake.",
    items: [
      ["Sprinkle Me Happy", "Sprinkle cake", 7.95],
      ["Fudge Fantasy", "Chocolate fudge cake tray with ice cream & custard", 7.95],
      ["The Matilda Moment", "Matilda cake", 8.95],
      ["The Trunchbull Tower", "Trunchbull cake", 11.95],
    ],
  },
  {
    handle: "brownie-bar",
    name: "The Brownie Bar",
    description: "Decadent brownies with your favourite toppings.",
    items: [
      ["Nutella Melt", "Nutella", 6.95],
      ["Kinder Dream", "Kinder", 6.95],
      ["Oreo Overload", "Oreo", 6.95],
      ["Lotus Drizzle", "Lotus", 6.95],
      ["Peanut Butter Perfection", "Peanut butter", 6.95],
      ["Strawberry Snow", "White chocolate & strawberry", 6.95],
      ["Raspberry Romance", "White chocolate & raspberry", 6.95],
      ["Berry Brownie Cup", "Brownie cup with strawberries", 7.95],
    ],
  },
  {
    handle: "crunch-cake",
    name: "Crunch Cake",
    description: "A rich, crunchy delight with layers of soft cake, chocolate ganache and crunch.",
    items: [
      ["Lotus Crunch Cake", "", 6.95],
      ["Oreo Crunch Cake", "", 6.95],
      ["Mini Egg Crunch Cake", "", 6.95],
      ["Kinder Crunch Cake", "", 6.95],
    ],
  },
  {
    handle: "pudding-paradise",
    name: "Pudding Paradise",
    description: "Smooth, creamy and irresistibly delicious.",
    items: [
      ["Classic Banana Bliss", "Banana pudding", 6.95],
      ["Oreo Banana Dream", "Oreo banana pudding", 6.95],
      ["Lotus Banana Love", "Lotus banana pudding", 6.95],
      ["Gulab Jamun Tray", "Warm, syrupy gulab jamuns, served with cream", 7.49],
    ],
  },
  {
    handle: "milk-cake-collection",
    name: "The Milk Cake Collection",
    description: "Soft, creamy and soaked in sweetness.",
    items: [
      ["Dubai Dream", "Dubai", 5.95],
      ["Kinder Cloud", "Kinder", 5.95],
      ["Velvet Lotus", "Lotus velvet", 5.95],
      ["Lotus Indulgence", "Lotus", 5.95],
      ["Oreo Cloud Nine", "Oreo", 5.95],
      ["Ferrero Fantasy", "Ferrero", 5.95],
      ["Kinder Brownie Bliss", "Kinder brownie", 5.95],
    ],
  },
  {
    handle: "warm-and-wonderful",
    name: "Warm & Wonderful",
    description: "",
    items: [["Apple Crumble", "Served warm with custard and white chocolate sauce", 7.95]],
  },
  {
    handle: "pancake-parlour",
    name: "The Pancake Parlour",
    description: "Fluffy mini pancakes, made for sweet moments. Portion of 8 £7.95, portion of 12 £9.95.",
    sizes: [
      ["8", "Portion of 8", 7.95],
      ["12", "Portion of 12", 9.95],
    ],
    items: [
      ["Berry Beautiful", "Strawberry"],
      ["White Choc Wonderland", "White chocolate"],
      ["Choco Loco", "Milk chocolate"],
      ["Oreo Obsession", "Oreo"],
      ["Lotus Luxe", "Lotus"],
      ["Kinder Kingdom", "Kinder"],
      ["Pistachio Perfection", "Pistachio"],
    ],
  },
  {
    handle: "strawberry-sensation",
    name: "The Strawberry Sensation",
    description: "Our indulgent strawberry cup creations.",
    items: [
      ["Strawberry Cup", "", 9.95],
      ["Strawberry Kunafa Cup", "", 9.95],
    ],
  },
  {
    handle: "sip-society",
    name: "The Sip Society",
    description: "Your favourite drinks with a sweet twist.",
    items: [
      ["Italian Hot Chocolate", "", 3.45],
      ["Spanish Iced Latte", "", 5.45],
      ["Kinder Iced Latte", "", 5.45],
      ["Nutella Iced Latte", "", 5.45],
    ],
  },
  {
    handle: "karak-chai",
    name: "Karak Chai",
    description: "",
    items: [["Karak Chai", "", 3.49]],
  },
  {
    handle: "milkshakes",
    name: "Milkshakes",
    description: "Thick, creamy and totally indulgent.",
    items: ["Oreo", "Lotus", "Kinder", "Ferrero", "Strawberry", "Banana", "Vanilla"].map(f => [
      `${f} Milkshake`,
      "",
      5.95,
    ]),
  },
  {
    handle: "fruity-splash",
    name: "The Fruity Splash",
    description: "Refreshing and fruity.",
    items: [
      ["Watermelon Wave", "Watermelon", 5.45],
      ["Orange Zest", "Orange", 5.45],
      ["Pineapple Burst", "Pineapple", 5.45],
      ["Pomegranate Bliss", "Pomegranate", 5.45],
      ["Apple Crush", "Apple", 5.45],
    ],
  },
];

const slug = s =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function buildItem(section, [name, description, price], size) {
  const base = slug(name);
  const handle = size ? `${base}-${size[0]}` : base;
  return {
    id: `fallback_${handle}`,
    handle,
    variant_id: `fallback_${handle}`,
    name: size ? `${name} (${size[1].toLowerCase()})` : name,
    menu_name: name,
    description,
    price: size ? size[2] : price,
    currency_code: "gbp",
    available: true,
    category: section.name,
    image: null,
    nutrition: null,
    nutrition_per_100: null,
    total_grams: null,
    diet: null,
    faith: null,
    allergens: null,
    tags: null,
    options: null,
    variants: null,
  };
}

export const FALLBACK_LOCATION = {
  id: "fallback_western-avenue",
  slug: "western-avenue",
  name: "Western Avenue",
  address: "600-610 Western Avenue",
  postal_code: "W3 0TE",
  city: "London",
  country_code: "gb",
  phone: "",
  hours: "Every day 17:00–02:00",
  fallback: true,
};

export const FALLBACK_LOCATIONS = { locations: [FALLBACK_LOCATION] };

export function getFallbackMenu() {
  return {
    location_id: FALLBACK_LOCATION.id,
    location_slug: FALLBACK_LOCATION.slug,
    locale: "en",
    info: null,
    diet_tag_legend: null,
    meal_builder: null,
    fallback: true,
    categories: SECTIONS.map(section => ({
      id: `fallback_${section.handle}`,
      handle: section.handle,
      name: section.name,
      description: section.description,
      items: section.sizes
        ? section.items.flatMap(item => section.sizes.map(size => buildItem(section, item, size)))
        : section.items.map(item => buildItem(section, item)),
    })),
  };
}
