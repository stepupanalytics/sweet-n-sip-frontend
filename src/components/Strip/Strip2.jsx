import { LuHeart, LuSparkles, LuUtensils } from "react-icons/lu";

const filmstripItems = [
  {
    image: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    title: "Mediterranean Bowl",
    tag: "West",
  },
  {
    image: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    title: "Fresh Daily Mezze",
    tag: "De Pijp",
  },
  {
    image: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
    title: "Artisanal Spreads",
    tag: "Zuidas",
  },
  {
    image: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    title: "Warm Atmosphere",
    tag: "Atmosphere",
  },
  {
    image: "/mima-images/642d2925480f67381d40c6fe_Mima-173_crop_websafe-p-1080.jpg",
    title: "Crispy Herb Falafel",
    tag: "Daily Special",
  },
  {
    image: "/mima-images/642d2648a355e81c6d988176_Mima-256_websafe-p-800.jpg",
    title: "Sumac & Olive Oil",
    tag: "Secret Recipe",
  },
];

export default function Strip2() {
  return (
    <div className="relative w-full overflow-hidden bg-[#234736] py-5 sm:py-6 border-y border-white/10 select-none">
      {/* Reverse gliding filmstrip */}
      <div className="animate-marquee-reverse flex items-center gap-4 sm:gap-6">
        {[...filmstripItems, ...filmstripItems].map((item, index) => (
          <div
            key={`filmstrip-${index}`}
            className="group flex items-center gap-3 rounded-full bg-white/10 px-3.5 py-1.5 backdrop-blur-md border border-white/15 shrink-0 transition-transform hover:scale-105"
          >
            <div className="h-8 w-8 overflow-hidden rounded-full border border-white/30 shrink-0">
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-editorial text-sm sm:text-base text-[#f7f3ec] font-normal whitespace-nowrap">
              {item.title}
            </span>
            <span className="rounded-full bg-[#c96d53]/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
              {item.tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
