import Image from "next/image";
import Link from "next/link";
import FooterSocialLinks from "@/components/site/FooterSocialLinks";
import { getSiteSettings } from "@/lib/settings";

const linkClass =
  "group relative inline-flex w-fit text-[13px] font-medium leading-[1.9] tracking-[0.01em] text-white/70 transition-all duration-300 ease-out hover:translate-x-1 hover:text-[#e8b88a] focus-visible:text-[#e8b88a] focus-visible:outline-none";

const underlineClass =
  "absolute -bottom-0.5 left-0 h-px w-0 bg-[#e8b88a] transition-all duration-300 ease-out group-hover:w-full";

const quickLinks = [
  { label: "Anxiety", href: "/categories/anxiety" },
  { label: "Symptoms", href: "/categories/symptoms" },
  { label: "Treatments", href: "/categories/treatments" },
  { label: "Therapy", href: "/categories/therapy" },
];

const legalLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "About Us", href: "/about" },
  { label: "Write for Us", href: "/write-for-us-mental-health" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];


export default async function SiteFooter() {
  const settings = await getSiteSettings();

  return (
    <footer className="relative isolate overflow-hidden bg-[#18372f] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_0%,rgba(111,154,134,0.13),transparent_38%),radial-gradient(ellipse_at_90%_100%,rgba(232,184,138,0.07),transparent_35%)]"
      />

      <div className="mx-auto max-w-[1240px] px-6 pb-7 pt-14 sm:px-8 sm:pb-8 sm:pt-16 lg:px-10 lg:pt-[68px]">
        <div className="grid grid-cols-1 items-start gap-11 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-12 lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-x-14">
          {/* BRAND */}
          <div className="flex items-start">
            <div className="flex flex-col items-start">
              <Link
                href="/"
                aria-label="OWN YOUR MIND home"
                className="inline-flex items-center gap-3 rounded-sm transition-opacity duration-300 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8b88a]"
              >
                <Image
  src="/header-gemini-logo.jpeg"
  alt="OWN YOUR MIND logo"
  width={68}
  height={68}
  className="h-[62px] w-[62px] shrink-0 rounded-full object-contain sm:h-[68px] sm:w-[68px]"
/>

                <span className="font-serif text-[19px] font-semibold leading-tight tracking-[0.035em] text-white">
                  OWN YOUR
                  <span className="block text-white">MIND</span>
                </span>
              </Link>

              <p className="mt-5 max-w-[310px] text-[12px] font-normal leading-[1.9] tracking-[0.01em] text-white/60">
                Explore thoughtful guides on anxiety, symptoms, treatments, and
                therapy. Find useful resources and personal stories to better
                understand mental health.
              </p>
              <FooterSocialLinks
                facebook={settings.facebook}
                pinterest={settings.pinterest}
                instagram={settings.instagram}
              />
            </div>
          </div>

          {/* QUICK LINKS */}
          <nav aria-label="Quick links">
            <h2 className="mb-6 text-[11px] font-extrabold uppercase tracking-[0.19em] text-[#e8c49f]">
              OUR CATEGORIES
            </h2>

            <ul className="space-y-2">
              <li>
                <Link href="/" className={linkClass}>
                  <span>Home</span>
                  <span className={underlineClass} />
                </Link>
              </li>

              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    <span>{link.label}</span>
                    <span className={underlineClass} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* LEGAL */}
          <nav aria-label="Legal information">
            <h2 className="mb-6 text-[11px] font-extrabold uppercase tracking-[0.19em] text-[#e8c49f]">
              LEGAL
            </h2>

            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    <span>{link.label}</span>
                    <span className={underlineClass} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* BOTTOM DIVIDER */}
        <div className="mt-12 border-t border-white/[0.12] pt-6 sm:mt-14 sm:pt-7">
          <p className="text-[10px] font-medium tracking-[0.045em] text-white/45 sm:text-[11px]">
            © 2026 OWN YOUR MIND. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
