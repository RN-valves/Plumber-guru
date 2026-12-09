import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LOGO_WIDTH = 800;
const LOGO_HEIGHT = 681;

type LogoProps = {
  href?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
};

export function Logo({
  href = "/",
  className,
  imageClassName,
  priority = false,
  sizes = "(max-width: 640px) 128px, 180px",
}: LogoProps) {
  const image = (
    <Image
      src="/logo.png"
      alt="Plumber Guru"
      width={LOGO_WIDTH}
      height={LOGO_HEIGHT}
      sizes={sizes}
      priority={priority}
      className={cn(
        "h-12 w-auto object-contain sm:h-14 lg:h-[3.75rem]",
        imageClassName
      )}
    />
  );

  if (!href) {
    return (
      <div className={cn("inline-flex shrink-0 items-center", className)}>
        {image}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0 items-center", className)}
      aria-label="Plumber Guru Home"
    >
      {image}
    </Link>
  );
}
