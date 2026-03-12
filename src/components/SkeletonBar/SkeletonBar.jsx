const toneClasses = {
  default: "bg-(--color-highlight)/12",
  light: "bg-white/14",
};

export default function SkeletonBar({ className = "", tone = "default" }) {
  return (
    <div className={`rounded-full ${toneClasses[tone] ?? toneClasses.default} ${className}`} />
  );
}
