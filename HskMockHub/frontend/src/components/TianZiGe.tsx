export function TianZiGe({
  char,
  size = "md",
  className = "",
}: {
  char: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass =
    size === "sm"
      ? "h-12 w-12 text-2xl rounded-lg"
      : size === "lg"
        ? "h-24 w-24 text-5xl sm:h-28 sm:w-28 sm:text-6xl rounded-xl"
        : "h-16 w-16 text-4xl rounded-lg";

  return (
    <span
      className={`tian-zi-ge hanzi-serif inline-flex shrink-0 items-center justify-center font-medium text-stone-900 select-none ${sizeClass} ${className}`}
    >
      {char}
    </span>
  );
}
