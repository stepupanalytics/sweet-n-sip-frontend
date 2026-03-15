const MENU_TABS = [
  {
    id: "salads",
    items: [
      {
        id: 1,
        name: "Large Mixed Appetizer",
        price: 19.95,
        description:
          "Large Appetizer Platter — a selection of popular appetizers served in larger portions for several people.",
      },
      {
        id: 2,
        name: "Small Mixed Appetizer",
        price: 14.95,
        description:
          "Appetizer platter: hummus, baba ghanoush, tabbouleh, fattoush, and stuffed grape leaves.",
      },
      {
        id: 3,
        name: "Arabic Salad Big",
        price: 7.95,
        description: "Fresh cucumber, tomato, and lettuce with a light lemon dressing.",
      },
      {
        id: 4,
        name: "Arabic Salad Small",
        price: 5.95,
        description: "Fresh cucumber, tomato, and lettuce with a light lemon dressing.",
      },
      {
        id: 5,
        name: "Yogurt",
        price: 4.95,
        description: "Creamy fermented milk served chilled as a refreshing side dish.",
      },
      {
        id: 6,
        name: "Yogurt with cucumber",
        price: 6.95,
        description: "Yogurt with cucumber — refreshing seasoned yogurt with cucumber.",
      },
      {
        id: 7,
        name: "Hummus",
        price: 10.95,
        description: "Mashed chickpeas with tahini, lemon, and olive oil.",
      },
      {
        id: 8,
        name: "Warq anib",
        price: 8.95,
        description: "Stuffed grape leaves filled with rice, veggies, or meat.",
      },
      {
        id: 9,
        name: "Baba ghanoush",
        price: 9.95,
        description: "Roasted eggplant with tahini, garlic, lemon, and olive oil.",
      },
      {
        id: 10,
        name: "Fattoush",
        price: 8.95,
        description:
          "Levantine salad with fresh veggies, toasted bread, olive oil, and lemon juice.",
      },
      {
        id: 11,
        name: "Arugula Salad",
        price: 8.95,
        description: "Fresh arugula with tomatoes and onions dressed with olive oil and lemon.",
      },
      {
        id: 12,
        name: "Tabbouleh",
        price: 8.95,
        description: "Levantine salad with bulgur, parsley, tomatoes, green onions, and mint.",
      },
      {
        id: 13,
        name: "Sahawag",
        price: 2.95,
        description: "Spicy salad with tomatoes, herbs, and Yemeni green pepper.",
      },
      {
        id: 14,
        name: "Sahawag with cheese",
        price: 3.95,
        description: "Hara salad with feta and fresh tomatoes.",
      },
    ],
  },

  {
    id: "side_dishes",
    items: [
      {
        id: 1,
        name: "Grilled vegetables",
        price: 13.95,
        description:
          "Mixed vegetables dish cooked from eggplant, zucchini, potatoes, and fresh bell peppers.",
      },
      {
        id: 2,
        name: "Marq",
        price: 1.95,
        description: "Flavorful liquid made by simmering meat, vegetables, or bones.",
      },
      {
        id: 3,
        name: "Foul",
        price: 14.95,
        description: "Beans cooked with onions and tomatoes in the Yemeni Kashna style.",
      },
      {
        id: 4,
        name: "Beans",
        price: 14.95,
        description: "Red or white beans cooked with tomatoes and onions in Yemeni Kashna style.",
      },
      {
        id: 5,
        name: "Mandy Rice",
        price: 6.95,
        description:
          "Fragrant rice cooked with aromatic spices, often served with meat or chicken.",
      },
      {
        id: 6,
        name: "White Rice",
        price: 6.95,
        description: "Fluffy steamed rice, a versatile side dish.",
      },
      {
        id: 7,
        name: "Moulkhia",
        price: 11.95,
        description:
          "Green leafy dish made from jute leaves cooked in a slightly slimy soup, often served with rice or bread.",
      },
      {
        id: 8,
        name: "Kibda",
        price: 17.95,
        description: "Sheep liver dish with fresh onions, garlic, and tomatoes.",
      },
      {
        id: 9,
        name: "Yemeni Oat & Beef Soup",
        price: 2.95,
        description: "Smooth and hearty oat soup with tender beef, delicately seasoned.",
      },
      {
        id: 10,
        name: "Shakshoka",
        price: 12.95,
        description: "Egg dish cooked in rich tomato sauce.",
      },
      {
        id: 11,
        name: "Shakshoka with cheese",
        price: 14.95,
        description: "Eggs cooked in tomato sauce topped with melted cheese.",
      },
      {
        id: 12,
        name: "Patat",
        price: 5.95,
        description: "Fresh potatoes cooked or fried, seasoned to taste.",
      },
      {
        id: 13,
        name: "Hummus with lahm",
        price: 13.45,
        description: "Hummus topped with spiced meat and pine nuts, served warm.",
      },
      {
        id: 14,
        name: "Moulawah",
        price: 2.95,
        description:
          "Middle Eastern leafy dish made from jute leaves cooked in a slightly slimy soup or stew, often served with rice or bread.",
      },
    ],
  },

  {
    id: "sharing_platters",
    items: [
      {
        id: 1,
        name: "Belqees Royal",
        price: 109.95,
        description:
          "Large mix appetizers, 2 marq, meat dish, fish dish, fahsa meat, 2 cold drinks.",
      },
      {
        id: 2,
        name: "Belqees Express",
        price: 69.95,
        description: "Small mix appetizers, 2 marq, 2 chicken dishes, 1 chakchoka, 2 cold drinks.",
      },
      {
        id: 3,
        name: "Seafood Platter for 2 People",
        price: 55.95,
        description:
          "Grilled or fried dorado fish, sayyadiyah rice, white rice, fried shrimp, crispy calamari, tahini and spicy red sauce.",
      },
      {
        id: 4,
        name: "Belqees Seafood Platter (For 4 Persons)",
        price: 99.95,
        description:
          "Grilled or fried dorado fish, sayyadiyah rice, white rice, fried shrimp (approx. 25 pcs), crispy calamari, tahini sauce, spicy red sauce.",
      },
    ],
  },

  {
    id: "side_sharing_platters",
    items: [
      {
        id: 1,
        name: "Moutabak Salty",
        price: 14.95,
        description:
          "Salty mutabak — stuffed pastry with salty cheese and eggs, fried until golden and crispy.",
      },
      {
        id: 2,
        name: "Moutabak with cheese",
        price: 14.95,
        description: "Thin dough filled with cheese, shaped round, baked until cooked.",
      },
      {
        id: 3,
        name: "Mutabak lahm",
        price: 16.95,
        description:
          "Thin dough filled with meat, onions and spices, shaped round and baked until cooked.",
      },
      {
        id: 4,
        name: "Mutabak Nutella",
        price: 14.95,
        description: "Sweet folded pastry with Nutella, crispy outside and soft inside.",
      },
    ],
  },

  {
    id: "meat_dishes",
    items: [
      {
        id: 1,
        name: "Mandy lahm",
        price: 26.95,
        description:
          "Authentic Yemeni basmati rice cooked with traditional spices, served with tender slow-cooked lamb.",
      },
      {
        id: 2,
        name: "Zurbian lahm",
        price: 26.95,
        description: "Roasted lamb with rice and Yemeni spices, especially served on weekends.",
      },
      {
        id: 3,
        name: "Meat Hanith",
        price: 26.95,
        description:
          "Slow-cooked lamb prepared in traditional Tihami style, wrapped in banana leaves for rich flavor.",
      },
      {
        id: 4,
        name: "Fahasa lahm",
        price: 22.95,
        description:
          "Tender mashed beef or veal cooked in Al-Hardah or Al-Mudarah pan, served with Al-Malawah bread.",
      },
      {
        id: 5,
        name: "Rumamastouk lahm",
        price: 26.95,
        description:
          "Fresh lamb cooked with vegetables in a funnel-shaped pot, popular in central and northern Yemen including Sana'a.",
      },
      {
        id: 6,
        name: "Lahm on Request without Rice",
        price: 18.95,
        description: "Meat cooked to order, served without rice.",
      },
    ],
  },

  {
    id: "chicken_dishes",
    items: [
      {
        id: 1,
        name: "Mandi Chicken",
        price: 18.95,
        description:
          "Authentic Yemeni basmati rice infused with traditional spices, served with juicy slow-cooked chicken.",
      },
      {
        id: 2,
        name: "Zurbian Chicken",
        price: 18.95,
        description:
          "Fresh chicken cooked in the southern Yemeni style with a mix of spices and special spices, typically served on weekends.",
      },
      {
        id: 3,
        name: "Chicken Hanith",
        price: 18.95,
        description:
          "Slow-cooked chicken prepared in traditional Tihami style, wrapped in banana leaves for rich flavor.",
      },
      {
        id: 4,
        name: "Akdah Chicken",
        price: 17.5,
        description:
          "Fresh chicken mashed and cooked with onions, garlic, fresh potatoes, and special spices.",
      },
      {
        id: 5,
        name: "Chicken on Request without Rice",
        price: 10.95,
        description:
          "Fresh chicken cooked in a pot with distinctive Arabic spices for a rich authentic flavor, served without rice.",
      },
      {
        id: 6,
        name: "Moqalqal Hadrami Chicken",
        price: 18.95,
        description:
          "Hadrami-style chicken cooked with tender chicken, onions, and spices, served hot with bread or rice.",
      },
    ],
  },

  {
    id: "fish_dishes",
    items: [
      {
        id: 1,
        name: "Belqees Shrimp",
        price: 29.95,
        description: "Shrimp bag with white rice, tahini, and humr. (weekends only)",
      },
      {
        id: 2,
        name: "Sayadiyah Fish",
        price: 25.95,
        description: "Crispy fried fish served in the traditional Sayadiyah style.",
      },
      {
        id: 3,
        name: "Fried Shrimp",
        price: 24.95,
        description: "Fresh shrimp marinated with spices, fried crispy and served with sauces.",
      },
      {
        id: 4,
        name: "Sanouna Fish",
        price: 22.95,
        description:
          "Fresh fish cooked in tomato sauce with special spices, served with signature Malawah bread.",
      },
      {
        id: 5,
        name: "Sanouna Shrimp",
        price: 22.95,
        description: "Shrimp cooked with vegetables and spices, usually prepared by frying.",
      },
      {
        id: 6,
        name: "Tanoor Fish",
        price: 22.95,
        description:
          "Fresh grilled fish from the brick oven served with the famous Sanaweq chili sauce.",
      },
      {
        id: 7,
        name: "Shrimp Box",
        price: 24.95,
        description:
          "Arugula salad, fresh arugula with tomatoes and onions dressed with olive oil and lemon.",
      },
      {
        id: 8,
        name: "Grilled Jumbo Shrimp",
        price: 29.95,
        description: "Juicy jumbo shrimp grilled to perfection with flavorful spices.",
      },
      {
        id: 9,
        name: "Sayadiyah Rice",
        price: 9.95,
        description: "Sayadiyah rice cooked with seafood flavors like shrimp and fish with spices.",
      },
      {
        id: 10,
        name: "Fried Jumbo Shrimp",
        price: 29.95,
        description: "Crispy outside and tender inside, served with a delicious sauce.",
      },
      {
        id: 11,
        name: "Brown Grouper (per kg)",
        price: null,
        description:
          "Fresh brown grouper served grilled or fried, accompanied by Sayadiyah rice or white rice.",
      },
      {
        id: 12,
        name: "Fresh Parrotfish (per kg)",
        price: null,
        description:
          "Fresh whole parrotfish grilled or fried to perfection, served with Sayadiyah rice or steamed white rice.",
      },
    ],
  },

  {
    id: "desserts",
    items: [
      {
        id: 1,
        name: "Masoub Malaki",
        price: 13.95,
        description: "Masoub with added cream, nigella sativa and natural honey.",
      },
      {
        id: 2,
        name: "Arykah Malaki",
        price: 14.95,
        description: "Areekah dish with a quantity of luxurious nuts, natural honey and cheese.",
      },
      {
        id: 3,
        name: "Masoub Double Cream",
        price: 12.95,
        description:
          "Traditional Yemeni dessert made with mashed bananas, bread and honey, topped with rich double cream.",
      },
      {
        id: 4,
        name: "Fruit Salad",
        price: 7.95,
        description: "A mix of fresh seasonal fruits served chilled and refreshing.",
      },
      {
        id: 5,
        name: "Kunafah",
        price: 8.95,
        description:
          "Traditional Middle Eastern dessert made with shredded pastry, cheese or cream, and sweet syrup.",
      },
      {
        id: 6,
        name: "One Piece Cake",
        price: 7.95,
        description: "One slice of homemade cake with many delicious flavors to choose from.",
      },
      {
        id: 7,
        name: "Fattah",
        price: 9.95,
        description:
          "A traditional sweet dish made with crumbled bread mixed with either dates or bananas.",
      },
      {
        id: 8,
        name: "Bint AlSahn",
        price: 8.95,
        description:
          "Flatbread baked with egg yolk, nigella seeds and honey, traditionally served with tea.",
      },
      {
        id: 9,
        name: "Belqees Cup",
        price: 6.95,
        description: "Creamy caramel or pistachio Muhallebi served in a dessert cup.",
      },
    ],
  },

  {
    id: "drinks",
    items: [
      {
        id: 1,
        name: "Spa Blue",
        price: 2.45,
        description: "Spa Blue bottled water.",
      },
      {
        id: 2,
        name: "Spa Rood",
        price: 2.95,
        description: "Sparkling bottled water.",
      },
      {
        id: 3,
        name: "Coca-Cola Zero",
        price: 2.95,
        description: "Sugar-free Coca-Cola soft drink.",
      },
      {
        id: 4,
        name: "Coca-Cola",
        price: 2.95,
        description: "Classic Coca-Cola soft drink.",
      },
      {
        id: 5,
        name: "Fanta",
        price: 2.95,
        description: "Orange flavored Fanta soft drink.",
      },
      {
        id: 6,
        name: "7 Up",
        price: 6.95,
        description: "Refreshing lemon-lime soda.",
      },
      {
        id: 7,
        name: "Ice Tea Lipton",
        price: 3.45,
        description: "Lipton iced tea.",
      },
      {
        id: 8,
        name: "Barbican",
        price: 3.95,
        description: "Non-alcoholic malt beverage.",
      },
      {
        id: 9,
        name: "Red Bull",
        price: 3.45,
        description: "Energy drink.",
      },
      {
        id: 10,
        name: "Vimto",
        price: 2.95,
        description: "Sweet mixed fruit cordial drink.",
      },
      {
        id: 11,
        name: "Ayran",
        price: 2.45,
        description: "Traditional yogurt drink.",
      },
      {
        id: 12,
        name: "Capri Sun",
        price: 2.45,
        description: "Fruit juice drink pouch.",
      },
    ],
  },

  {
    id: "fresh_juices",
    items: [
      {
        id: 1,
        name: "Lemon",
        price: 7.95,
        description: "Fresh lemon juice.",
      },
      {
        id: 2,
        name: "Lemon Mint Juice",
        price: 8.95,
        description: "Fresh lemon juice blended with mint.",
      },
      {
        id: 3,
        name: "Arayesy Juice",
        price: 9.95,
        description: "Traditional Yemeni fruit juice.",
      },
      {
        id: 4,
        name: "Arayesy with Fruit",
        price: 10.95,
        description: "Arayesy juice mixed with fresh fruits.",
      },
      {
        id: 5,
        name: "Orange Juice",
        price: 8.95,
        description: "Fresh squeezed orange juice.",
      },
      {
        id: 6,
        name: "Mango Juice",
        price: 8.95,
        description: "Fresh mango juice.",
      },
      {
        id: 7,
        name: "Avocado with Milk",
        price: 9.45,
        description: "Creamy avocado blended with milk.",
      },
      {
        id: 8,
        name: "Mijoto",
        price: 7.95,
        description: "Refreshing mojito-style mint drink.",
      },
      {
        id: 9,
        name: "Banana with Milk",
        price: 9.45,
        description: "Banana blended with milk.",
      },
      {
        id: 10,
        name: "Belqees Cocktail",
        price: 10.45,
        description: "Mixed fruit cocktail juice.",
      },
    ],
  },

  {
    id: "warm_drinks",
    items: [
      {
        id: 1,
        name: "Adni Thee",
        price: 2.95,
        description: "Traditional Yemeni Adni tea with milk and spices.",
      },
      {
        id: 2,
        name: "Thee",
        price: 2.45,
        description: "Classic tea.",
      },
      {
        id: 3,
        name: "Tea Pot",
        price: 7.95,
        description: "Pot of freshly brewed tea.",
      },
      {
        id: 4,
        name: "Adeni Tea Pot",
        price: 9.95,
        description: "Pot of traditional Adeni tea with milk and spices.",
      },
      {
        id: 5,
        name: "Latte",
        price: 4.95,
        description: "Espresso with steamed milk and light foam.",
      },
      {
        id: 6,
        name: "Espresso",
        price: 3.95,
        description: "Strong concentrated coffee shot.",
      },
      {
        id: 7,
        name: "Cortado",
        price: 3.95,
        description: "Espresso balanced with warm milk.",
      },
      {
        id: 8,
        name: "Flat White",
        price: 4.95,
        description: "Smooth espresso with velvety microfoam milk.",
      },
      {
        id: 9,
        name: "Cappuccino",
        price: 4.95,
        description: "Espresso with steamed milk and thick foam.",
      },
      {
        id: 10,
        name: "Black Coffee",
        price: 3.95,
        description: "Freshly brewed black coffee.",
      },
      {
        id: 11,
        name: "Cold Pro Coffee",
        price: 5.95,
        description: "Cold brewed coffee served chilled.",
      },
      {
        id: 12,
        name: "Arab Coffee Dalah",
        price: 11.95,
        description: "Traditional Arabic coffee served in a dallah pot.",
      },
      {
        id: 13,
        name: "V60",
        price: 6.95,
        description: "Pour-over coffee brewed using the V60 method.",
      },
    ],
  },

  {
    id: "catering_and_whole_meals",
    items: [
      {
        id: 1,
        name: "Whole Lamb (Hele Lahm)",
        price: 500,
        description: "approx 18-22 kg — serves ~20 people",
      },
      {
        id: 2,
        name: "Half Lamb",
        price: 250,
        description: "serves ~10 people",
      },
    ],
  },
];

export default MENU_TABS;
