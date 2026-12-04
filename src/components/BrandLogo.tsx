import Link from "next/link";

// Kishamba Media logo: the K mark (public/brand/mark.svg) + a two-line
// wordmark set in HTML (KISHAMBA / MEDIA) so it stays crisp and uses the
// site font instead of depending on a system font inside an SVG.
export default function BrandLogo({ variant = "light", size = "md" }: { variant?: "light" | "dark"; size?: "sm" | "md" }) {
  const mark = size === "md" ? "h-11 w-11" : "h-8 w-8";
  const text = size === "md" ? "text-[1.35rem]" : "text-base";
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Kishamba Media — Nyumbani">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mark.svg" alt="" className={`${mark} shrink-0`} width={44} height={44} />
      <span className={`flex flex-col font-sans font-black uppercase leading-[0.95] ${text}`}>
        <span className={variant === "dark" ? "text-white" : "text-secondary-900"}>Kishamba</span>
        <span className="tracking-[0.32em] text-primary-500">Media</span>
      </span>
    </Link>
  );
}
