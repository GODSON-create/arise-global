import { avatarGradient, initials } from "@/lib/arise-utils";
import { cn } from "@/lib/utils";

export function Portrait({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null | undefined;
  className?: string | undefined;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        loading="lazy"
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center font-display text-2xl font-semibold text-white",
        className,
      )}
      style={{ backgroundImage: avatarGradient(name) }}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}