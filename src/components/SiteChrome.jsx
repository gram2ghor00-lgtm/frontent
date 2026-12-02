"use client";
import { usePathname } from "next/navigation";

// Landing pages (/lp/*) are standalone, distraction-free pages:
// they hide the site header/footer and use full-width layout.
const isLanding = (pathname) => pathname?.startsWith("/lp/");

export function ChromeOnly({ children }) {
  const pathname = usePathname();
  if (isLanding(pathname)) return null;
  return children;
}

export function MainContainer({ children }) {
  const pathname = usePathname();
  if (isLanding(pathname)) {
    return <main className="flex-1 w-full">{children}</main>;
  }
  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {children}
    </main>
  );
}
