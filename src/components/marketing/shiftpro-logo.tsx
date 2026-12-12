import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ShiftProLogoProps = {
  className?: string;
  variant?: "full" | "icon";
};

export function ShiftProLogo({
  className,
  variant = "full",
}: ShiftProLogoProps) {
  const src =
    variant === "icon"
      ? "/brand/logo-icon.svg"
      : "/brand/logo-full.svg";

  const width = variant === "icon" ? 36 : 180;
  const height = 36;

  return (
    <Link href="/" className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src={src}
        alt="NexAIpla ShiftPro"
        width={width}
        height={height}
        priority
        className="h-9 w-auto dark:hidden"
      />
      <Image
        src={
          variant === "icon"
            ? "/brand/logo-icon-dark.svg"
            : "/brand/logo-full-dark.svg"
        }
        alt=""
        width={width}
        height={height}
        priority
        className="hidden h-9 w-auto dark:block"
        aria-hidden
      />
    </Link>
  );
}