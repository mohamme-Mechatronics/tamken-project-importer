// Rafal logo (crimson lockup), used in the login card and app header.
import logo from "@/assets/rafal-logo.png.asset.json";

export function BrandMark({ className = "" }: { className?: string; compact?: boolean }) {
  return <img src={logo.url} alt="رافال للطاقة المتجددة" className={`w-auto object-contain dark:brightness-125 ${className}`} />;
}
