export default function SocialIcon({ icon }) {
  return (
    <div
      className="w-8 h-8 flex items-center justify-center rounded-full text-(--color-highlight) text-300 bg-(--color-background)
      hover:bg-(--color-highlight) hover:text-(--color-background) transition cursor-pointer"
    >
      {icon}
    </div>
  );
}
